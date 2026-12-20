import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

const Modal = ({ title, zIndex = 50, onClose, children }) => {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    // Пока модалка открыта, страница под ней не прокручивается
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-slate-900/50 p-4"
      style={{ zIndex }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <Stack>
          <h3 className="text-base font-semibold">{title}</h3>
          {children}
        </Stack>
      </div>
    </div>
  );
};

// Часть 1: два сетапа одной и той же модалки
const StandardVsPortal = () => {
  const [standardOpen, setStandardOpen] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);

  return (
    <Card>
      <Stack>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Стандартная: модалка в разметке карточки
            </p>
            {/* transform создаёт новый containing block для fixed-потомков,
                а overflow: hidden обрезает модалку по границам карточки */}
            <div
              className="relative h-72 overflow-hidden rounded-xl border border-dashed border-slate-300 bg-white"
              style={{ transform: 'translateZ(0)' }}
            >
              <Stack className="p-4">
                <Text>
                  fixed inset-0 здесь означает «на всю карточку», а не «на весь экран»: карточка
                  с transform перехватывает позиционирование у viewport.
                </Text>
                <Row wrap>
                  <Button size="sm" onClick={() => setStandardOpen(true)}>
                    Открыть стандартную модалку
                  </Button>
                </Row>
              </Stack>
              {standardOpen && (
                <Modal title="Стандартная модалка" onClose={() => setStandardOpen(false)}>
                  <Text>Закрыть можно крестом по фону, кнопкой ниже или клавишей Escape.</Text>
                  <Row wrap>
                    <Button size="sm" onClick={() => setStandardOpen(false)}>
                      Закрыть
                    </Button>
                  </Row>
                </Modal>
              )}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
              С порталом: модалка в отдельном слое #modal-root
            </p>
            <div className="h-72 rounded-xl border border-dashed border-slate-300 bg-white p-4">
              <Stack>
                <Text>
                  Тот же компонент, но createPortal рендерит его в #modal-root в конце body —
                  вне #root и вне любых контекстов стекинга карточек.
                </Text>
                <Row wrap>
                  <Button size="sm" onClick={() => setPortalOpen(true)}>
                    Открыть модалку через портал
                  </Button>
                </Row>
              </Stack>
              {portalOpen &&
                createPortal(
                  <Modal title="Модалка через портал" onClose={() => setPortalOpen(false)}>
                    <Text>Закрыть можно крестом по фону, кнопкой ниже или клавишей Escape.</Text>
                    <Row wrap>
                      <Button size="sm" onClick={() => setPortalOpen(false)}>
                        Закрыть
                      </Button>
                    </Row>
                  </Modal>,
                  document.getElementById('modal-root')
                )}
            </div>
          </div>
        </div>
        <Text>
          Разница только в контейнере портала: стандартная модалка остаётся потомком карточки в
          DOM и наследует её transform и overflow, портальная — сосед #root в конце body и
          позиционируется от viewport.
        </Text>
        <pre className="overflow-auto rounded-lg bg-slate-900 p-3 font-[monospace] text-xs leading-5 text-white">
          {`document.body
├─ #root          ← приложение и стандартная модалка здесь
│  └─ ...card     (transform + overflow: hidden клипают fixed-потомков)
└─ #modal-root    ← отдельный слой, сюда рендерится портальная модалка`}
        </pre>
      </Stack>
    </Card>
  );
};

// Часть 2: вложенная модалка. Без портала вторая модалка упирается в контексты
// стекинга первой; через портал обе лежат в одном слое #modal-root,
// и вторая оказывается позже в DOM — поэтому сверху.
const NestedPortals = () => {
  const [outerOpen, setOuterOpen] = useState(false);
  const [innerOpen, setInnerOpen] = useState(false);

  return (
    <Card>
      <Stack>
        <Text>
          Откройте внешнюю модалку и из неё — внутреннюю. Внутренняя рендерится порталом позже
          внешней в тот же #modal-root, поэтому при равном z-index она сверху. Закрытие
          внутренней возвращает к внешней: её DOM-элемент не трогали.
        </Text>
        <Row wrap>
          <Button size="sm" onClick={() => setOuterOpen(true)}>
            Открыть внешнюю модалку
          </Button>
        </Row>
        {outerOpen &&
          createPortal(
            <Modal
              title="Внешняя модалка"
              zIndex={50}
              onClose={() => {
                setOuterOpen(false);
                setInnerOpen(false);
              }}
            >
              <Text>Внутренняя модалка откроется поверх этой, вторым слоем в #modal-root.</Text>
              <Row wrap>
                <Button size="sm" variant="secondary" onClick={() => setInnerOpen(true)}>
                  Открыть внутреннюю модалку
                </Button>
                <Button size="sm" onClick={() => setOuterOpen(false)}>
                  Закрыть
                </Button>
              </Row>
            </Modal>,
            document.getElementById('modal-root')
          )}
        {innerOpen &&
          createPortal(
            <Modal
              title="Внутренняя модалка"
              zIndex={50}
              onClose={() => setInnerOpen(false)}
            >
              <Text>
                Этот слой позже внешнего в DOM слоя #modal-root, поэтому виден сверху при том же
                z-index — отдельно согласовывать порядки не нужно.
              </Text>
              <Row wrap>
                <Button size="sm" onClick={() => setInnerOpen(false)}>
                  Закрыть внутреннюю
                </Button>
              </Row>
            </Modal>,
            document.getElementById('modal-root')
          )}
      </Stack>
    </Card>
  );
};

const ModalSetups = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Стандартная модалка против модалки с порталом
      </h2>
      <StandardVsPortal />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Вложенные модалки: слои в одном контейнере портала
      </h2>
      <NestedPortals />
    </section>
  </div>
);

export default ModalSetups;
