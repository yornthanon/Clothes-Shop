import "@/components/catalog/plp.css";

export default function ShopLoading() {
  return (
    <div className="vanna-plp vanna-plp-loading" aria-busy="true" aria-label="Loading shop">
      <div className="vanna-plp-wrap">
        <div className="vanna-plp-skel-crumb" />
        <div className="vanna-plp-skel-title" />
        <div className="vanna-plp-grid cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="vanna-plp-skel-card">
              <div className="vanna-plp-skel-img" />
              <div className="vanna-plp-skel-line" />
              <div className="vanna-plp-skel-line short" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
