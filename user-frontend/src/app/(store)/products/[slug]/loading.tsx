import "@/components/product/pdp.css";

export default function ProductLoading() {
  return (
    <div className="pdp pdp-loading" aria-busy="true" aria-label="Loading product">
      <div className="pdp-wrap">
        <div className="pdp-skel pdp-skel-crumb" />
        <div className="pdp-main">
          <div className="pdp-gallery">
            <div className="pdp-skel pdp-skel-shot" />
            <div className="pdp-skel pdp-skel-shot" />
            <div className="pdp-skel pdp-skel-shot" />
            <div className="pdp-skel pdp-skel-shot" />
          </div>
          <div className="pdp-buy">
            <div className="pdp-skel pdp-skel-line w-40" />
            <div className="pdp-skel pdp-skel-line w-80" />
            <div className="pdp-skel pdp-skel-line w-24" />
            <div className="pdp-skel pdp-skel-block" />
            <div className="pdp-skel pdp-skel-cta" />
          </div>
        </div>
      </div>
    </div>
  );
}
