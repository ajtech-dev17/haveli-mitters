import React from 'react';
import {createRoot} from 'react-dom/client';
import {LiveCentre} from './live-centre.jsx';

export function mountViewer(node){
 const root=createRoot(node);
 return {
  show(v,config,lang,message){
   if(message||!v?.state?.innings?.length){
    root.render(<div className="viewer-empty" role="status">{message||'No live match right now.'}</div>);
    return;
   }
   const clubSettings={clubName:config.brand_name,clubNameUr:config.brand_name_ur||config.brand_name,logoUrl:config.logo_url};
   root.render(<LiveCentre key={v.match_id} match={{broadcast:v}} state={{clubSettings}} lang={lang} settings={config.clubPages||{}} embedded/>);
  },
  destroy(){root.unmount()}
 };
}
