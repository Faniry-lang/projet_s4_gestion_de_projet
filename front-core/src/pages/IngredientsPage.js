import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  FaPlusCircle,
  FaEdit,
  FaTrash,
  FaLeaf,
  FaSpinner,
  FaExclamationTriangle
} from 'react-icons/fa';
import api from '../const/api';

const toArray = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
};

const IngredientsPage = () => {
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    nom: '',
    quantite_stock: '',
    unite_mesure: '',
    cout: '',
    date_achat: ''
  });
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchIngredients = async () => {
    try {
      const res = await axios.get(api('admin/ingredients'));
      setIngredients(toArray(res.data));
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement des ingrédients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIngredients();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAddModal = () => {
    setForm({
      nom: '',
      quantite_stock: '',
      unite_mesure: '',
      cout: '',
      date_achat: ''
    });
    setEditId(null);
    setModalOpen(true);
  };

  const openEditModal = (ingredient) => {
    setForm({
      nom: ingredient.nom,
      quantite_stock: ingredient.stockMinimum || '',
      unite_mesure: ingredient.uniteMesure,
      cout: ingredient.prixUnitaire || '',
      date_achat: ingredient.createdAt ? ingredient.createdAt.split('T')[0] : ''
    });
    setEditId(ingredient.id);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      nom: form.nom,
      quantite_stock: parseFloat(form.quantite_stock),
      unite_mesure: form.unite_mesure,
      cout: parseFloat(form.cout),
      date_achat: form.date_achat || undefined,
    };

    try {
      if (editId) {
        await axios.put(api(`admin/ingredients/${editId}`), payload);
      } else {
        await axios.post(api('admin/ingredients'), payload);
      }
      setModalOpen(false);
      fetchIngredients();
    } catch (err) {
      console.error(err);
      setError('Erreur lors de la sauvegarde');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Confirmer la suppression de cet ingrédient ?')) return;
    try {
      await axios.delete(api(`admin/ingredients/${id}`));
      fetchIngredients();
    } catch (err) {
      console.error(err);
      setError('Erreur lors de la suppression');
    }
  };

  return (
    <div className="container mt-5">
      <div className="card rounded-4 p-4 border-0 bg-light-subtle shadow-sm">
        <h3 className="mb-4 text-primary d-flex align-items-center justify-content-between">
          <span><FaLeaf className="me-2" /> Ingrédients</span>
          <button onClick={openAddModal} className="btn btn-success">
            <FaPlusCircle className="me-1" /> Ajouter un ingrédient
          </button>
        </h3>

        {/* Erreur */}
        {error && (
          <div className="alert alert-danger shadow-sm rounded-3 bg-danger bg-opacity-10 text-danger">
            <h5 className="alert-heading">
              <FaExclamationTriangle className="me-2" />Erreur
            </h5>
            <p>{error}</p>
          </div>
        )}

        {/* Table */}
        {loading ? (
          <div className="d-flex justify-content-center my-5">
            <FaSpinner className="fa-spin text-success" size={40} />
          </div>
        ) : (
          <div className="table-responsive rounded-4 shadow-sm">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Nom</th>
                  <th>Quantité stock</th>
                  <th>Unité de mesure</th>
                  <th>Coût unitaire (Ar)</th>
                  <th>Date d'achat</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {ingredients.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center text-muted">
                      Aucun ingrédient trouvé.
                    </td>
                  </tr>
                ) : (
                  ingredients.map((ingr, index) => (
                    <tr key={ingr.id}>
                      <td>{index + 1}</td>
                      <td>{ingr.nom}</td>
                      <td>{ingr.stockMinimum}</td>
                      <td>{ingr.uniteMesure}</td>
                      <td>{parseFloat(ingr.prixUnitaire).toFixed(2)}</td>
                      <td>{ingr.createdAt ? ingr.createdAt.split('T')[0] : '-'}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          onClick={() => openEditModal(ingr)}
                        >
                          <FaEdit />
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(ingr.id)}
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal Popup */}
        {modalOpen && (
          <div
            className="modal show d-block"
            tabIndex="-1"
            role="dialog"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={closeModal}
          >
            <div
              className="modal-dialog modal-dialog-centered"
              role="document"
              onClick={e => e.stopPropagation()}
            >
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">{editId ? 'Modifier l\'ingrédient' : 'Ajouter un ingrédient'}</h5>
                  <button type="button" className="btn-close" aria-label="Close" onClick={closeModal}></button>
                </div>
                <form onSubmit={handleSubmit}>
                  <div className="modal-body">
                    <div className="mb-3">
                      <label className="form-label">Nom</label>
                      <input
                        type="text"
                        name="nom"
                        value={form.nom}
                        onChange={handleChange}
                        className="form-control"
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Quantité stock</label>
                      <input
                        type="number"
                        step="0.01"
                        name="quantite_stock"
                        value={form.quantite_stock}
                        onChange={handleChange}
                        className="form-control"
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Unité de mesure</label>
                      <input
                        type="text"
                        name="unite_mesure"
                        value={form.unite_mesure}
                        onChange={handleChange}
                        className="form-control"
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Coût unitaire (€)</label>
                      <input
                        type="number"
                        step="0.01"
                        name="cout"
                        value={form.cout}
                        onChange={handleChange}
                        className="form-control"
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Date d'achat (optionnelle)</label>
                      <input
                        type="date"
                        name="date_achat"
                        value={form.date_achat}
                        onChange={handleChange}
                        className="form-control"
                      />
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="submit" className="btn btn-success">
                      {editId ? 'Modifier' : 'Ajouter'}
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={closeModal}>
                      Annuler
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default IngredientsPage;
