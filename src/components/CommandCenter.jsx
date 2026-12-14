import { useEffect, useState } from "react";
import CommandCenterHome from "./CommandCenterHome";
import IdentityCore from "./modules/IdentityCore";
import Projects from "./modules/Projects";
import TechCore from "./modules/TechCore";
import Experience from "./modules/Experience";
import AiLab from "./modules/AiLab";
import FutureBuilds from "./modules/FutureBuilds";

const MODULE_COMPONENTS = {
  "01": IdentityCore, "02": Projects, "03": TechCore,
  "04": Experience, "05": AiLab, "06": FutureBuilds,
};

export default function CommandCenter() {
  const [active, updateActive] = useState(()=>{try{const id=sessionStorage.getItem("archive-module");return Object.hasOwn(MODULE_COMPONENTS,id)?id:null;}catch{return null;}});
  const setActive=(id)=>{try{if(id)sessionStorage.setItem("archive-module",id);else sessionStorage.removeItem("archive-module");sessionStorage.removeItem("archive-project");}catch{} updateActive(id);};

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [active]);

  const ActiveModule = active ? MODULE_COMPONENTS[active] : null;

  return (
    <div className="command-shell">
      <div className={active ? "command-view-hidden" : "command-view-active"}>
        <CommandCenterHome onOpen={setActive} />
      </div>
      {ActiveModule && (
        <div className="module-view-active">
          <ActiveModule onBack={() => setActive(null)} />
        </div>
      )}
    </div>
  );
}