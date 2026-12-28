import { C } from "../theme/tokens";

export function FontStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Lexend:wght@500;600;700&family=Plus+Jakarta+Sans:wght@500;600;800&display=swap');
      html, body, #root {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        background-color: ${C.bg};
        text-align: left;
      }
      .kf-body { font-family: 'Inter', system-ui, sans-serif; }
      .kf-display { font-family: 'Lexend', 'Inter', system-ui, sans-serif; }
      * { box-sizing: border-box; }
      ::-webkit-scrollbar { width: 8px; height: 8px; }
      ::-webkit-scrollbar-thumb { background: #CBD6D2; border-radius: 8px; }
      .kf-focus:focus-visible { outline: 2px solid ${C.primary}; outline-offset: 2px; }
      @keyframes kfIn { from { opacity:0; transform: translateY(6px);} to {opacity:1; transform:none;} }
      .kf-anim { animation: kfIn .28s ease both; }

      @media (max-width: 768px) {
        .kf-desktop-sidebar { display: none !important; }
        .kf-mobile-header-btn { display: flex !important; }
        .kf-grid-2col { grid-template-columns: 1fr !important; }
        .kf-patient-row { grid-template-columns: 1fr !important; }
        .kf-patient-actions { align-items: flex-start !important; flex-direction: row !important; flex-wrap: wrap !important; }
        .kf-bottom-nav { display: flex !important; }
        .kf-main-content { padding: 16px !important; padding-bottom: 84px !important; }
        .kf-login-split { flex-direction: column !important; }
        .kf-login-brand { display: none !important; }
        .kf-modal-form-grid { grid-template-columns: 1fr !important; }
        .kf-table-container { overflow-x: auto !important; }
        .kf-landing-hero { grid-template-columns: 1fr !important; }
        .kf-landing-grid-3 { grid-template-columns: 1fr !important; }
        .kf-landing-grid-2 { grid-template-columns: 1fr !important; }
        .kf-landing-nav-links { display: none !important; }
      }

      @media (min-width: 769px) {
        .kf-mobile-header-btn { display: none !important; }
        .kf-mobile-drawer { display: none !important; }
        .kf-bottom-nav { display: none !important; }
      }

      @media print {
        body * { visibility: hidden; }
        .printable-area, .printable-area * { visibility: visible; }
        .printable-area {
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
          padding: 20px;
          background: #fff !important;
          color: #000 !important;
        }
        .no-print { display: none !important; }
      }
    `}</style>
  );
}
