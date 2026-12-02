import { useEffect, useState } from 'react';
import PokemonCard from './components/PokemonCard';
import { getPokemons } from './services/pokeapi';

function App() {
  const [pokemons, setPokemons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  function loadPokemons() {
    setLoading(true);
    setError(null);
    getPokemons()
      .then(setPokemons)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(loadPokemons, []);

  return (
    <main>
      <header>
        <h1>Pokédex</h1>
        <p>10 Pokémon aleatorios obtenidos desde la PokeAPI</p>
        <button onClick={loadPokemons} disabled={loading}>
          Mostrar otros 10
        </button>
      </header>

      {loading && <p className="status">Cargando Pokémon...</p>}
      {error && <p className="status error">{error}</p>}

      <section className="grid">
        {pokemons.map((pokemon) => (
          <PokemonCard key={pokemon.id} pokemon={pokemon} />
        ))}
      </section>
    </main>
  );
}

export default App;
