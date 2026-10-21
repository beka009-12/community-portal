import { FC } from "react";
import scss from "./Header.module.scss";

const Header: FC = () => {
  return (
    <header className={scss.header}>
      <h1>Header</h1>
    </header>
  );
};

export default Header;
