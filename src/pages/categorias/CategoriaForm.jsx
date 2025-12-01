import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import categoriasService from '../../services/categoriasService';
import './CategoriaForm.css';

const CategoriaForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(isEditMode);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    activo: true,
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditMode) {
      loadCategoria();
    }
  }, [id]);

  const loadCategoria = async () => {
    setLoadingData(true);
    const result = await categoriasService.getById(id);
    
    if (result.success) {
      setFormData({
        nombre: result.data.nombre,
        descripcion: result.data.descripcion || '',
        activo: result.data.activo,
      });
    } else {
      setError(result.message);
    }
    setLoadingData(false);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    } else if (formData.nombre.length < 3) {
      newErrors.nombre = 'Mínimo 3 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    let result;
    if (isEditMode) {
      result = await categoriasService.update(id, formData);
    } else {
      result = await categoriasService.create(formData);
    }

    if (result.success) {
      setSuccess(isEditMode ? '¡Categoría actualizada!' : '¡Categoría creada!');
      setTimeout(() => {
        navigate('/categorias');
      }, 1500);
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  if (loadingData) {
    return (
      <div className="categoria-form-container">
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Cargando categoría...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="categoria-form-container">
      <div className="categoria-form-header">
        <button className="btn-back" onClick={() => navigate('/categorias')}>
          ← Volver
        </button>
        <div className="header-title">
          <h1>{isEditMode ? '✏️ Editar Categoría' : '➕ Nueva Categoría'}</h1>
          <p>{isEditMode ? 'Actualiza la información de la categoría' : 'Crea una nueva categoría para organizar productos'}</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <span>✅</span>
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="categoria-form-card">
        <div className="form-section-cat">
          <div className="section-header-cat">
            <div className="section-icon-cat">📂</div>
            <h3>Información de la Categoría</h3>
          </div>

          <div className="form-field-cat">
            <label htmlFor="nombre" className="field-label-cat">
              Nombre de la Categoría <span className="required">*</span>
            </label>
            <div className="input-wrapper-cat">
              <span className="input-icon-cat">📝</span>
              <input
                type="text"
                id="nombre"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                className={`field-input-cat ${errors.nombre ? 'input-error' : ''}`}
                placeholder="Electrónica, Alimentos, Ropa..."
                disabled={loading}
              />
            </div>
            {errors.nombre && <span className="error-msg-cat">{errors.nombre}</span>}
          </div>

          <div className="form-field-cat">
            <label htmlFor="descripcion" className="field-label-cat">
              Descripción
            </label>
            <div className="input-wrapper-cat">
              <span className="input-icon-cat">📄</span>
              <textarea
                id="descripcion"
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                className="field-textarea-cat"
                placeholder="Describe brevemente esta categoría..."
                rows="4"
                disabled={loading}
              />
            </div>
          </div>

          <div className="estado-section-cat">
            <div className="estado-info-cat">
              <label className="estado-label-cat">Estado de la Categoría</label>
              <p className="estado-description-cat">
                {formData.activo 
                  ? '✅ La categoría está activa y visible en el sistema' 
                  : '❌ La categoría está inactiva y no será visible'}
              </p>
            </div>
            <label className="switch-cat">
              <input
                type="checkbox"
                name="activo"
                checked={formData.activo}
                onChange={handleChange}
                disabled={loading}
              />
              <span className="slider-cat"></span>
            </label>
          </div>
        </div>

        <div className="form-actions-cat">
          <button
            type="button"
            className="btn-cancel-cat"
            onClick={() => navigate('/categorias')}
            disabled={loading}
          >
            ✕ Cancelar
          </button>
          <button
            type="submit"
            className="btn-submit-cat"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner-small"></div>
                {isEditMode ? 'Actualizando...' : 'Creando...'}
              </>
            ) : (
              <>{isEditMode ? '✅ Guardar Cambios' : '➕ Crear Categoría'}</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CategoriaForm;