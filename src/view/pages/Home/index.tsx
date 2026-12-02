import CommonLayout from "../../components/CommonLayout";
import Section_01 from "./sections/Section_01";
import Section_02 from "./sections/Section_02";
import Section_03 from "./sections/Section_03";
import Section_04 from "./sections/Section_04";
import Section_05 from "./sections/Section_05";
import Section_06 from "./sections/Section_06";

export default function Home() {
  return (
    <CommonLayout>
      <Section_01 />
      <Section_02 />
      <Section_03 />
      <Section_04 />
      <Section_05 />
      <Section_06 />
    </CommonLayout>
  );
}
