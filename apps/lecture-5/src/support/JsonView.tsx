// Значение в виде JSON — так студент видит, что именно форма отдаёт наружу
const JsonView = ({ value, emptyText = '—' }: { value: unknown; emptyText?: string }) => (
  <pre className="overflow-auto rounded-lg bg-slate-900 p-3 font-mono text-xs leading-5 text-white">
    {value === null ? emptyText : JSON.stringify(value, null, 2)}
  </pre>
);

export default JsonView;
