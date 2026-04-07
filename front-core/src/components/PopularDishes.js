import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../const/api';
import { ShoppingCart } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

const toDishesArray = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (Array.isArray(payload?.items)) {
    return payload.items;
  }

  return [];
};

const PopularDishes = () => {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTopMenus = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get(`${API_BASE_URL}${api('admin/stats/top/menus')}`);
        setDishes(toDishesArray(res.data));
      } catch (err) {
        setError('Erreur de chargement des plats populaires');
      } finally {
        setLoading(false);
      }
    };
    fetchTopMenus();
  }, []);

  return (
    <div className="card">
      <div className="card-header">
        <ShoppingCart size={20} className="card-icon" />
        <h3 className="card-title">Plats les plus vendus</h3>
      </div>
      <div className="dishes-list">
        {loading && <div>Chargement...</div>}
        {error && <div style={{ color: 'red' }}>{error}</div>}
        {!loading && !error && dishes.length === 0 && <div>Aucun plat populaire</div>}
        {!loading && !error && dishes.map((dish, index) => {
          const photoPath = dish.photoUrl || dish.photo_url;
          const photoUrl = photoPath ? `${API_BASE_URL}/uploads/menus/${photoPath}` : '/placeholder.jpg';
          return (
            <div key={index} className="dish-item">
              <img
                src={photoUrl}
                alt={dish.nom}
                className="dish-image"
              />
              <div className="dish-info">
                <span className="dish-name">{dish.nom}</span>
                <span className="dish-orders">{dish.quantiteTotale || dish.quantite_totale} Commandes</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PopularDishes;