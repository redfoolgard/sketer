import { useState } from "react";
import "../styles/sidebar.css";
import { Link } from "react-router-dom";

const TreeNode = ({ node }) => {
  const [expanded, setExpanded] = useState(false);

  const hasChildren = node.children || node.tables;

  return (
    <li>
      <div className="menu-node" onClick={() => setExpanded(!expanded)}>
        {hasChildren && (expanded ? "▼ " : "▶ ")}
        {node.icon && <span>{node.icon} </span>}
        {node.name}
      </div>

      {expanded && (
        <ul className="submenu">
          {node.children &&
            node.children.map((child, idx) => (
              <TreeNode key={idx} node={child} />
            ))}
          {node.tables &&
  node.tables.map((tbl, idx) => (
    <li key={idx}>
      <Link to={typeof tbl === "string" ? `${node.route}/${tbl.toLowerCase().replace(/\s+/g, "-")}` : tbl.route}>
        {typeof tbl === "string" ? tbl : tbl.name}
      </Link>
    </li>
  ))}

        </ul>
      )}
    </li>
  );
};

export default function MenuTree({ data }) {
  return (
    <div className="menu-tree">
      <ul>
        {data.map((node, idx) => (
          <TreeNode key={idx} node={node} />
        ))}
      </ul>
    </div>
  );
}
