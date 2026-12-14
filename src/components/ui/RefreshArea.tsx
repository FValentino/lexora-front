type RefreshAreaProps = {
  isRefreshing: boolean;
  children: React.ReactNode;
};

export default function RefreshArea({ isRefreshing, children }: RefreshAreaProps) {
  return (
    <>
      <p role="status" className="sr-only">
        {isRefreshing ? "Cargando..." : ""}
      </p>
      <div aria-busy={isRefreshing} className={`transition-opacity ${isRefreshing ? "opacity-50" : ""}`}>
        {children}
      </div>
    </>
  );
}