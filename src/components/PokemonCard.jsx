function PokemonCard({ pokemon }) {
  return (
    <article className="card">
      <span className="card-number">#{String(pokemon.id).padStart(3, '0')}</span>
      <img src={pokemon.image} alt={`Imagen de ${pokemon.name}`} loading="lazy" />
      <h2>{pokemon.name}</h2>
      <p>{pokemon.description}</p>
    </article>
  );
}

export default PokemonCard;
