// children — это всё, что записано между открывающим и закрывающим тегами компонента.
// Если тег одиночный, children равно undefined, и на его месте ничего не выводится
const Card = ({ emoji, name, price, children }) => (
  <div className="card flex flex-col items-start gap-1">
    <span className="text-4xl">{emoji}</span>
    <p className="font-medium">{name}</p>
    <p className="muted">Цена: {price}</p>
    {children}
  </div>
);

const Children = () => (
  <div className="grid grid-cols-3 gap-4">
    <Card emoji="📺" name="Телевизор" price="50 000">
      Нет в наличии
    </Card>
    <Card emoji="📱" name="Телефон" price="60 000">
      <button type="button" className="btn">
        Участвовать в аукционе
      </button>
    </Card>
    <Card emoji="💻" name="Ноутбук" price="70 000" />
  </div>
);

export default Children;
