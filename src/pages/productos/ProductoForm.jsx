import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import productosService from '../../services/productosService';
import categoriasService from '../../services/categoriasService';
import './ProductoForm.css';

const ProductoForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(isEdit);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    stock: '',
    categoriaId: '',
    imagenUrl: '',
    activo: true,
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadCategorias();
    if (isEdit) {
      loadProducto();
    }
  }, [id]);

  const loadCategorias = async () => {
    const result = await categoriasService.getAll();
    if (result.success) {
      setCategorias(result.data);
    }
  };

  const loadProducto = async () => {
    setLoadingData(true);
    const result = await productosService.getById(id);
    
    if (result.success) {
      const producto = result.data;
      setFormData({
        nombre: producto.nombre || '',
        descripcion: producto.descripcion || '',
        precio: producto.precio || '',
        stock: producto.stock || '',
        categoriaId: producto.categoriaId || '',
        imagenUrl: producto.imagenUrl || '',
        activo: producto.activo ?? true,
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
    
    // Limpiar error del campo
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }

    if (!formData.precio || formData.precio <= 0) {
      newErrors.precio = 'El precio debe ser mayor a 0';
    }

    if (formData.stock === '' || formData.stock < 0) {
      newErrors.stock = 'El stock no puede ser negativo';
    }

    if (!formData.categoriaId) {
      newErrors.categoriaId = 'Selecciona una categoría';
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

    // Preparar datos para enviar
    const dataToSend = {
      nombre: formData.nombre.trim(),
      descripcion: formData.descripcion.trim() || null,
      precio: parseFloat(formData.precio),
      stock: parseInt(formData.stock),
      categoriaId: parseInt(formData.categoriaId),
      imagenUrl: formData.imagenUrl.trim() || null,
      activo: formData.activo,
    };

    try {
      let result;
      
      if (isEdit) {
        result = await productosService.update(id, dataToSend);
      } else {
        result = await productosService.create(dataToSend);
      }

      if (result.success) {
        setSuccess(isEdit ? 'Producto actualizado exitosamente' : 'Producto creado exitosamente');
        setTimeout(() => {
          navigate('/productos');
        }, 1500);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Error al guardar el producto');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <div className="producto-form-container">
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Cargando producto...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="producto-form-container">
      {/* Header */}
      <div className="form-header">
        <div>
          <h1>{isEdit ? '✏️ Editar Producto' : '➕ Nuevo Producto'}</h1>
          <p>{isEdit ? 'Actualiza la información del producto' : 'Completa los datos del nuevo producto'}</p>
        </div>
        <button 
          className="btn-back"
          onClick={() => navigate('/productos')}
        >
          ← Cancelar
        </button>
      </div>

      {/* Mensajes */}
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

      {/* Formulario */}
      <form className="producto-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          {/* Nombre */}
          <div className="form-group">
            <label htmlFor="nombre" className="form-label required">
              Nombre del Producto
            </label>
            <input
              id="nombre"
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              className={`form-input ${errors.nombre ? 'error' : ''}`}
              placeholder="Ej: Arroz Blanco Valle 1kg"
              disabled={loading}
            />
            {errors.nombre && <span className="error-text">{errors.nombre}</span>}
          </div>

          {/* Categoría */}
          <div className="form-group">
            <label htmlFor="categoriaId" className="form-label required">
              Categoría
            </label>
            <select
              id="categoriaId"
              name="categoriaId"
              value={formData.categoriaId}
              onChange={handleChange}
              className={`form-select ${errors.categoriaId ? 'error' : ''}`}
              disabled={loading}
            >
              <option value="">Selecciona una categoría</option>
              {categorias.map(cat => (
                <option key={cat.categoriaId} value={cat.categoriaId}>
                  {cat.nombre}
                </option>
              ))}
            </select>
            {errors.categoriaId && <span className="error-text">{errors.categoriaId}</span>}
          </div>

          {/* Precio */}
          <div className="form-group">
            <label htmlFor="precio" className="form-label required">
              Precio
            </label>
            <div className="input-with-prefix">
              <span className="input-prefix">$</span>
              <input
                id="precio"
                type="number"
                name="precio"
                value={formData.precio}
                onChange={handleChange}
                className={`form-input with-prefix ${errors.precio ? 'error' : ''}`}
                placeholder="0.00"
                step="0.01"
                min="0"
                disabled={loading}
              />
            </div>
            {errors.precio && <span className="error-text">{errors.precio}</span>}
          </div>

          {/* Stock */}
          <div className="form-group">
            <label htmlFor="stock" className="form-label required">
              Stock Inicial
            </label>
            <input
              id="stock"
              type="number"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              className={`form-input ${errors.stock ? 'error' : ''}`}
              placeholder="0"
              min="0"
              disabled={loading}
            />
            {errors.stock && <span className="error-text">{errors.stock}</span>}
          </div>

          {/* Descripción (ocupa 2 columnas) */}
          <div className="form-group full-width">
            <label htmlFor="descripcion" className="form-label">
              Descripción
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              className="form-textarea"
              placeholder="Descripción detallada del producto..."
              rows="4"
              disabled={loading}
            />
          </div>

          {/* URL de Imagen */}
          <div className="form-group full-width">
            <label htmlFor="imagenUrl" className="form-label">
              URL de la Imagen
            </label>
            <input
              id="imagenUrl"
              type="url"
              name="imagenUrl"
              value={formData.imagenUrl}
              onChange={handleChange}
              className="form-input"
              placeholder="https://ejemplo.com/imagen.jpg"
              disabled={loading}
            />
            {formData.imagenUrl && (
              <div className="image-preview">
                <img 
                  src={formData.imagenUrl} 
                  alt="Preview"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              </div>
            )}
          </div>

          {/* Activo */}
          <div className="form-group full-width">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="activo"
                checked={formData.activo}
                onChange={handleChange}
                className="form-checkbox"
                disabled={loading}
              />
              <span>Producto activo</span>
            </label>
          </div>
        </div>

        {/* Botones */}
        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/productos')}
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner-small"></div>
                {isEdit ? 'Actualizando...' : 'Creando...'}
              </>
            ) : (
              <>{isEdit ? 'Actualizar Producto' : 'Crear Producto'}</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductoForm;