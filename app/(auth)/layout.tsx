import { type FC, ReactNode } from "react";

interface ILayout {
  children: ReactNode;
}

// No site header or footer: the login screen has its own.
const layout: FC<ILayout> = ({ children }) => {
  return <>{children}</>;
};

export default layout;
