import { createPortal } from 'react-dom';
import { useLayoutEffect, useRef, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Snackbar from '../../ui/Snackbar.jsx';
import Text from '../../ui/Text.jsx';
import Modal from '../../ui/Modal.jsx'

const ModalWithContent = ({ onClose }) => (
  <Modal onClose={onClose}>
    <Stack>
      <h3 className="text-base font-semibold">Модальное окно</h3>
      <Text>
        Кнопка ниже живёт в React-дереве карточки, хотя DOM-элемент модалки может быть в другом
        месте страницы.
      </Text>
    </Stack>
  </Modal>
);

const ModalPlanes = () => {
  const [inlineOpen, setInlineOpen] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Модалка: портал против inline
      </h2>
      <Card>
        <Stack>
          <div className="grid gap-4 md:grid-cols-2" onClick={() => console.log('click on div')}>
            <div onClick={() => console.log('click on left div')}>
              <p className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Без портала: модалка внутри карточки
              </p>
              <div
                className="relative h-64 overflow-hidden rounded-xl border border-dashed border-slate-300 bg-white"
                style={{ transform: 'translateZ(0)' }}
              >
                <Stack className="p-4">
                  <Text>
                    Карточка с transform и overflow: hidden. Откройте модалку — она «заперта»
                    внутри этих границ.
                  </Text>
                  <Row wrap>
                    <Button size="sm" onClick={() => setInlineOpen(true)}>
                      Открыть модалку без портала
                    </Button>
                    {inlineOpen && (
                      <ModalWithContent onClose={() => setInlineOpen(false)} />
                    )}
                  </Row>
                </Stack>
              </div>
            </div>
            <div onClick={() => console.log('click on right div')}>
              <p className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Через портал: модалка в #modal-root
              </p>
              <div className="h-64 rounded-xl border border-dashed border-slate-300 bg-white p-4">
                <Stack>
                  <Text>
                    Та же модалка, но createPortal уносит её в отдельный слой в конце body. Она
                    занимает весь экран и не зависит от карточки.
                  </Text>
                  <Row wrap>
                    <Button size="sm" onClick={() => setPortalOpen(true)}>
                      Открыть модалку через портал
                    </Button>
                    {portalOpen && createPortal(
                      <ModalWithContent onClose={() => setPortalOpen(false)} />,
                      document.getElementById('modal-root')
                    )}
                  </Row>
                </Stack>
              </div>
            </div>
          </div>
          <Text>
            События в портале всплывают по React-дереву, а не по DOM: клик по кнопке внутри модалки
            доходит до обработчика карточки, хотя DOM-элемент модалки — сосед карточки в конце
            body. На счётчике выше это видно после закрытия модалки.
          </Text>
        </Stack>
      </Card>
    </section>
  );
};

const InlineTooltip = ({ text, children }) => {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      {children}
      {open && (
        <span className="absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 rounded-lg bg-slate-900 px-3 py-1.5 text-xs whitespace-nowrap text-white shadow-lg">
          {text}
        </span>
      )}
    </span>
  );
};

const PortalTooltip = ({ text, children }) => {
  const anchorRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [rect, setRect] = useState(null);

  useLayoutEffect(() => {
    if (!open) {
      return;
    }
    const update = () => setRect(anchorRef.current?.getBoundingClientRect() ?? null);
    update();
    // capture: ловим прокрутку и вложенных скроллящихся контейнеров
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [open]);

  const left = rect
    ? Math.min(Math.max(rect.left + rect.width / 2, 80), window.innerWidth - 80)
    : 0;

  return (
    <span
      ref={anchorRef}
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      {children}
      {open &&
        rect &&
        createPortal(
          <div
            style={{
              position: 'fixed',
              left,
              top: rect.top - 8,
              transform: 'translate(-50%, -100%)',
            }}
            className="pointer-events-none z-[100] rounded-lg bg-slate-900 px-3 py-1.5 text-xs whitespace-nowrap text-white shadow-lg"
          >
            {text}
          </div>,
          document.getElementById('tooltip-root')
        )}
    </span>
  );
};

const TooltipPlanes = () => (
  <section className="flex flex-col gap-4">
    <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
      Тултип: портал против inline
    </h2>
    <Card>
      <Stack>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Inline-тултип в скроллящейся карточке
            </p>
            <div className="h-48 overflow-auto rounded-xl border border-dashed border-slate-300 bg-white">
              <div className="flex h-[300px] flex-col justify-between p-4">
                <Text>Листайте вниз: подсказка уезжает вместе с содержимым.</Text>
                <div className="flex justify-end">
                  <InlineTooltip text="Подсказка обрезана краем контейнера">
                    <Button size="sm" variant="secondary">
                      Наведи курсор
                    </Button>
                  </InlineTooltip>
                </div>
              </div>
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Портальный тултип в #tooltip-root
            </p>
            <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-4">
              <PortalTooltip text="Подсказка порталом: не обрезается и не скроллится">
                <Button size="sm">Наведи курсор</Button>
              </PortalTooltip>
            </div>
          </div>
        </div>
        <Text>
          Inline-подсказка — обычный потомок контейнера: её режут overflow и границы карточки, а
          при прокрутке она уезжает вместе с содержимым. Портальная подсказка рендерится в
          #tooltip-root в конце body, позиционируется fixed от якоря и остаётся поверх любых
          контейнеров.
        </Text>
      </Stack>
    </Card>
  </section>
);

const SnackbarPlanes = () => {
  const [snacks, setSnacks] = useState([]);

  const showSnack = (text) => {
    const id = Date.now() + Math.random();
    setSnacks((value) => [...value.slice(-2), { id, text }]);
  };

  const closeSnack = (id) => setSnacks((value) => value.filter((snack) => snack.id !== id));

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Снекбар через портал
      </h2>
      <Card>
        <Stack>
          <Text>
            Снекбар — всплывающее уведомление в углу экрана. Нажимайте кнопки: каждый снекбар
            рендерится порталом в #snackbar-root, сам закрывается через 4 секунды или по крестику,
            а несколько снекбаров складываются в стэк поверх страницы.
          </Text>
          <Row wrap>
            <Button size="sm" onClick={() => showSnack('Заказ сохранён, чек придёт на почту')}>
              Показать снекбар
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => showSnack('Не удалось подключиться к серверу, попробуйте ещё раз')}
            >
              Показать ещё один
            </Button>
          </Row>
          {!!snacks.length && createPortal(
            <div className="pointer-events-none fixed right-4 bottom-4 z-[90] flex flex-col items-end gap-2">
              {snacks.map((snack) => (
                <div key={snack.id} className="pointer-events-auto">
                  <Snackbar id={snack.id} text={snack.text} onClose={closeSnack} />
                </div>
              ))}
            </div>,
            document.getElementById('snackbar-root')
          )}
          <Text>
            DOM-элемент снекбара — в #snackbar-root в конце body, а компонент живёт в React-дереве
            этой карточки: стейт стэка и обработчик закрытия работают как обычно. Позиция fixed
            считается от viewport, поэтому overflow и контексты стекинга приложения снекбар не
            режут и не прячут.
          </Text>
        </Stack>
      </Card>
    </section>
  );
};

const Portals = () => (
  <div className="flex flex-col gap-8">
    <ModalPlanes />
    <TooltipPlanes />
    <SnackbarPlanes />
  </div>
);

export default Portals;
