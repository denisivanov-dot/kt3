import { useEffect, useState } from 'react';
import axios from 'axios';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function ImageUpload() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!file) {
      setPreview('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function selectFile(event) {
    setFile(event.target.files[0] || null);
    setResult(null);
    setProgress(0);
    setError('');
  }

  async function upload(event) {
    event.preventDefault();
    if (!file) return;

    const form = new FormData();
    form.append('file', file);
    setUploading(true);
    setProgress(0);
    setError('');
    setResult(null);
    try {
      const response = await axios.post(`${apiUrl}/upload`, form, {
        onUploadProgress: (event) => {
          if (event.total) setProgress(Math.round((event.loaded * 100) / event.total));
        },
      });
      setResult(response.data);
      setProgress(100);
    } catch (err) {
      setError(err.response?.data?.detail || 'Не удалось загрузить файл. Проверьте, запущен ли сервер.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <main className="page">
      <h1>Загрузка изображения</h1>
      <p className="intro">Выберите PNG или JPEG до 5 МБ. После загрузки сервер создаст миниатюру.</p>
      <form onSubmit={upload}>
        <label htmlFor="image">Изображение</label>
        <input id="image" type="file" accept="image/png,image/jpeg" onChange={selectFile} disabled={uploading} />
        {preview && <section><h2>Предпросмотр</h2><img src={preview} alt="Предпросмотр выбранного изображения" /></section>}
        <button disabled={!file || uploading}>{uploading ? 'Загрузка…' : 'Загрузить'}</button>
        {(uploading || progress > 0) && (
          <div className="progress" role="status">
            <progress value={progress} max="100" /> <span>{progress}%</span>
          </div>
        )}
        {error && <p className="error" role="alert">{error}</p>}
      </form>
      {result && (
        <section>
          <h2>Миниатюра с сервера</h2>
          <img src={result.thumbnail_url} alt="Миниатюра загруженного изображения" />
          <p><a href={result.url} target="_blank" rel="noreferrer">Открыть оригинал</a></p>
        </section>
      )}
    </main>
  );
}
