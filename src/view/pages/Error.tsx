import Container from "@view/components/Container";

export default function Error() {
  return (
    <Container className="py-[120px] text-center">
      <h1 className="text-[clamp(30px,3.2vw,44px)] leading-[1.28]">
        Página não encontrada
      </h1>
      <p className="mt-4 mb-8 text-xl leading-[1.45]">
        O endereço que você acessou não existe.
      </p>
    </Container>
  );
}
