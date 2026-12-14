import { useState } from 'react';

const PAYLOAD = `<img src=x onerror="alert('Украдены куки!')">`;

const JsxXss = () => {
  const [text, setText] = useState('');
  const [html, setHtml] = useState('');

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="card flex flex-col gap-3">
        <p className="muted">{'{text}'}</p>
        <div className="flex flex-wrap gap-2">
          <input
            className="input flex-1"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <button type="button" className="btn-secondary" onClick={() => setText(PAYLOAD)}>
            Вставить опасный пейлоад
          </button>
        </div>
        {/* Значение в фигурных скобках экранируется и выводится как текст */}
        <p className="break-words">{text}</p>
      </div>
      <div className="card flex flex-col gap-3">
        <p className="muted">dangerouslySetInnerHTML</p>
        <div className="flex flex-wrap gap-2">
          <input
            className="input flex-1"
            value={html}
            onChange={(event) => setHtml(event.target.value)}
          />
          <button type="button" className="btn-secondary" onClick={() => setHtml(PAYLOAD)}>
            Вставить опасный пейлоад
          </button>
        </div>
        {/* А здесь экранирование отключено сознательно */}
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  );
};

export default JsxXss;
