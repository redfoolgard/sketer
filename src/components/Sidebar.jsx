import MenuTree from "./MenuTree";
import menuData from "../menuData";
import "../styles/sidebar.css";

export default function Sidebar({ collapsed, onToggle }) {
  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <button onClick={onToggle}>{collapsed ? "▶" : "◀"}</button>
      {!collapsed && <MenuTree data={menuData} />}
    </aside>
  );
}
