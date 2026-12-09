import Header from "./Header";
import Footer from "./Footer";
import ContactModal from "./contact/ContactModal";
import WhatsAppButton from "./contact/WhatsAppButton";
import type { ReactNode } from "react";

interface CommonLayoutProps {
  children: ReactNode;
}

export default function CommonLayout({ children }: CommonLayoutProps) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <WhatsAppButton />
      <ContactModal />
    </>
  );
}
