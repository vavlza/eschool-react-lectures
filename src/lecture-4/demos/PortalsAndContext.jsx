import { createPortal } from 'react-dom';
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

// Контекст слоя: базовый z-index текущего слоя (страница — 0, модалка — 50).
// Портал уносит элемент в другой DOM-контейнер, но React-дерево не меняется,
// поэтому тултип по-прежнему читает контекст оттуда, где написан в коде.
const LayerContext = createContext(0);

// Позиция якоря для портального тултипа: fixed-координаты от viewport.
// Пересчитываем при прокрутке (capture ловит и вложенные скроллы) и ресайзе.
const useAnchorRect = (open, anchorRef) => {
  const [rect, setRect] = useState(null);

  useLayoutEffect(() => {
    if (!open) {
      return;
    }
    const update = () => setRect(anchorRef.current?.getBoundingClientRect() ?? null);
    update();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [open, anchorRef]);

  return rect;
};

// Тултип соседним элементом: DOM-потомок якоря внутри модалки.
// z-index здесь локальный — внутри контекста стекинга модалки (z-50),
// поэтому даже zIndex={10} оказывается поверх содержимого панели.
const InlineTooltip = ({ text, fixedZ, children }) => {
  const layer = useContext(LayerContext);
  const [open, setOpen] = useState(false);
  const zIndex = fixedZ ?? layer + 10;

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      {children}
      {open && (
        <span
          style={{ zIndex }}
          className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-lg bg-slate-900 px-3 py-1.5 text-xs whitespace-nowrap text-white shadow-lg"
        >
          {text} <span className="text-slate-400">· z {zIndex}</span>
        </span>
      )}
    </span>
  );
};

// Тултип через портал: DOM-элемент в #tooltip-root в конце body.
// Его z-index сравнивается уже в корневом контексте стекинга — наравне
// с самой модалкой (z-50), поэтому брать надо layer + 10 из контекста,
// а не константу: fixedZ={10} утонет под бэкдропом модалки.
const PortalTooltip = ({ text, fixedZ, children }) => {
  const layer = useContext(LayerContext);
  const anchorRef = useRef(null);
  const [open, setOpen] = useState(false);
  const rect = useAnchorRect(open, anchorRef);
  const zIndex = fixedZ ?? layer + 10;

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
              zIndex,
            }}
            className="pointer-events-none rounded-lg bg-slate-900 px-3 py-1.5 text-xs whitespace-nowrap text-white shadow-lg"
          >
            {text} <span className="text-slate-400">· z {zIndex}</span>
          </div>,
          document.getElementById('tooltip-root')
        )}
    </span>
  );
};

// Модалка задаёт слой для всего содержимого: Provider кладёт базовый
// z-index в LayerContext, и все тултипы внутри считают свой z от него.
const Modal = ({ zIndex = 50, onClose, children }) => {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <LayerContext value={zIndex}>
      <div
        className="fixed inset-0 flex items-center justify-center bg-slate-900/50 p-4"
        style={{ zIndex }}
        onClick={onClose}
      >
        <div
          className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl"
          onClick={(event) => event.stopPropagation()}
        >
          <Stack>{children}</Stack>
        </div>
      </div>
    </LayerContext>
  );
};

// Часть 1: тултип внутри модалки — конфликтов нет, оба варианта читают слой из контекста
const TooltipInsideModal = () => {
  const [open, setOpen] = useState(false);

  return (
    <Card>
      <Stack>
        <Row wrap>
          <PortalTooltip text="Вне модалки слой 0, тултип z 10">
            <Button size="sm" variant="secondary">
              Наведи курсор вне модалки
            </Button>
          </PortalTooltip>
          <Button size="sm" onClick={() => setOpen(true)}>
            Открыть модалку с тултипами
          </Button>
        </Row>
        {open && (
          <Modal onClose={() => setOpen(false)}>
            <h3 className="text-base font-semibold">Модалка и её тултипы</h3>
            <Text>
              Модалка положила в LayerContext значение 50. Оба тултипа ниже читают его через
              useContext и ставят себе z = слой + 10: inline — внутри контекста стекинга модалки,
              портальный — в корневом, поверх самой модалки.
            </Text>
            <Row wrap>
              <InlineTooltip text="Inline-тултип: соседний элемент в модалке">
                <Button size="sm" variant="secondary">
                  Inline-тултип
                </Button>
              </InlineTooltip>
              <PortalTooltip text="Портальный тултип: слой из контекста">
                <Button size="sm">Портальный тултип</Button>
              </PortalTooltip>
            </Row>
            <Text>
              Портал не конфликтует с модалкой: DOM-элемент тултипа живёт в #tooltip-root, а
              React-дерево и контекст — как у кнопки в модалке. Закрыть: фон, кнопка ниже или
              Escape.
            </Text>
            <Row wrap>
              <Button size="sm" variant="secondary" onClick={() => setOpen(false)}>
                Закрыть модалку
              </Button>
            </Row>
          </Modal>
        )}
      </Stack>
    </Card>
  );
};

// Часть 2: тот же тултип с захардкоженным z-index — портальный теряется под модалкой
const HardcodedZConflict = () => {
  const [open, setOpen] = useState(false);

  return (
    <Card>
      <Stack>
        <Text>
          Здесь тултипам задан fixedZ={10} вместо чтения слоя. Inline равнодушен к константе:
          его z-index работает внутри контекста стекинга модалки. А портальный с z 10
          сравнивается в корне с модалкой z 50 и уходит под её бэкдроп — подсказка не видна.
        </Text>
        <Row wrap>
          <Button size="sm" onClick={() => setOpen(true)}>
            Открыть модалку с «плохими» тултипами
          </Button>
        </Row>
        {open && (
          <Modal onClose={() => setOpen(false)}>
            <h3 className="text-base font-semibold">Что сломалось без контекста</h3>
            <Row wrap>
              <InlineTooltip text="Inline с z 10: работает, z локальный" fixedZ={10}>
                <Button size="sm" variant="secondary">
                  Inline, z = 10
                </Button>
              </InlineTooltip>
              <PortalTooltip text="Портал с z 10: под бэкдропом модалки" fixedZ={10}>
                <Button size="sm" variant="secondary">
                  Портал, z = 10
                </Button>
              </PortalTooltip>
              <PortalTooltip text="Портал читает слой: z = 60">
                <Button size="sm">Портал из контекста</Button>
              </PortalTooltip>
            </Row>
            <Text>
              Один и тот же z = 10 в двух местах даёт разный результат: z-index — не глобальное
              число, а значение внутри контекста стекинга. Портал меняет контекст стекинга
              (элемент уходит в корень), поэтому z надо брать из контекста слоя, где написан
              компонент, а не из константы.
            </Text>
            <Row wrap>
              <Button size="sm" variant="secondary" onClick={() => setOpen(false)}>
                Закрыть модалку
              </Button>
            </Row>
          </Modal>
        )}
      </Stack>
    </Card>
  );
};

const PortalsAndContext = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Тултип внутри модалки: портал и контекст слоя
      </h2>
      <TooltipInsideModal />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Конфликт без контекста: захардкоженный z-index
      </h2>
      <HardcodedZConflict />
    </section>
  </div>
);

export default PortalsAndContext;
