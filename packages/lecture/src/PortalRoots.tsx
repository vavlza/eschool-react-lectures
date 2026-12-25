// Слои для порталов — за пределами #root, в конце body. Их рендерит приложение-хост: общий хост или
// лекция, открытая отдельно. Демки ищут слои по id и рендерят туда модалки, тултипы и снекбары:
// там их не режут overflow и контексты стекинга карточек.
export function PortalRoots() {
  return (
    <>
      <div id="modal-root" onClick={() => console.log('click on modal root')} />
      <div id="snackbar-root" />
      <div id="tooltip-root" />
    </>
  );
}
