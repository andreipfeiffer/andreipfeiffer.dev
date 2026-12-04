import NextLink from "next/link";
import { useRouter } from "next/router";
import React from "react";

type Props = {
  href: string;
  children: React.ReactNode;
  className?: string;
  activeClass?: string;
  exact?: boolean;
};

export const MainLink = ({
  children,
  href,
  className = "",
  activeClass,
  exact = false,
}: Props) => {
  const router = useRouter();
  // we check only the first segment to match
  if (activeClass && isActivePath(href, exact)) {
    className = `${className} ${activeClass}`;
  }

  return (
    <NextLink href={href} className={className}>
      {children}
    </NextLink>
  );

  function isActivePath(path: string, exact: boolean) {
    if (exact) {
      return router.pathname === path;
    }

    return `/${router.pathname.split("/")[1]}`.startsWith(path);
  }
};
