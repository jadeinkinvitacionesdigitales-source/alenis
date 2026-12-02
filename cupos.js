const CuposAlenis = (() => {
  const url = 'https://jadeinkinvitacionesdigitales-source.github.io/alenis/';
  const predeterminados = 2;
  const maximo = 99;

  function validar(valor) {
    const cantidad = Number(valor);
    return /^\d+$/.test(valor) && cantidad >= 1 && cantidad <= maximo ? cantidad : null;
  }

  return {
    url, predeterminados, maximo, validar,
    leer(busqueda) {
      return validar(new URLSearchParams(busqueda).get('p')) ?? predeterminados;
    }
  };
})();
