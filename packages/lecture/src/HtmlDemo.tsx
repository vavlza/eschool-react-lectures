// Страница на чистом HTML: та же, что открыли бы отдельно, со своими стилями и скриптами.
// Скрипты в ней выполняются (демка про XSS запускает вредоносный payload), поэтому фрейм изолирован:
// без allow-same-origin у него другое происхождение, и скрипты страницы не доберутся до DOM
// и кук приложения. Остальные разрешения нужны самим страницам: allow-scripts — для их скриптов,
// allow-forms — иначе браузер не бросает событие submit, allow-modals — чтобы работал alert()
export function HtmlDemo({ title, url }: { title: string; url: string }) {
  return (
    <iframe
      src={url}
      title={title}
      sandbox="allow-forms allow-modals allow-scripts"
      className="w-full min-h-96 flex-1 rounded-xl border border-slate-200 bg-white"
    />
  );
}
