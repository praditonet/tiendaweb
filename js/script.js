// Sistema de almacenamiento en memoria
let productos = [
    {
        id: 1,
        nombre: "Smartphone Galaxy",
        precio: 299.99,
        stock: 15,
        descripcion: "Teléfono inteligente de última generación",
        imagen: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400"
    },
    {
        id: 2,
        nombre: "Laptop Pro",
        precio: 899.99,
        stock: 8,
        descripcion: "Laptop profesional para trabajo y gaming",
        imagen: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400"
    },
    {
        id: 3,
        nombre: "Auriculares Bluetooth",
        precio: 79.99,
        stock: 25,
        descripcion: "Auriculares inalámbricos con cancelación de ruido",
        imagen: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400"
    }
];

let carrito = [];
let productoEditando = null;

// Funciones de navegación
function mostrarSeccion(seccion) {
    // Ocultar todas las secciones
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-links button').forEach(b => b.classList.remove('active'));
    
    // Mostrar la sección seleccionada
    document.getElementById(seccion).classList.add('active');
    event.target.classList.add('active');
    
    if (seccion === 'productos') {
        cargarProductos();
    } else if (seccion === 'admin') {
        cargarProductosAdmin();
    }
}

// Funciones de productos
function cargarProductos() {
    const grid = document.getElementById('productos-grid');
    grid.innerHTML = '';

    productos.forEach(producto => {
        const card = crearCardProducto(producto);
        grid.appendChild(card);
    });
}

function crearCardProducto(producto) {
    const div = document.createElement('div');
    div.className = 'producto-card';
    
    const stockClass = producto.stock <= 5 ? 'stock-bajo' : '';
    const stockText = producto.stock <= 5 ? `¡Solo quedan ${producto.stock}!` : `Stock: ${producto.stock}`;
    
    div.innerHTML = `
        <div class="producto-img" style="background-image: url('${producto.imagen || ''}')">
            ${!producto.imagen ? '🏷️' : ''}
        </div>
        <div class="producto-info">
            <h3>${producto.nombre}</h3>
            <div class="producto-precio">$${producto.precio.toFixed(2)}</div>
            <div class="producto-stock ${stockClass}">${stockText}</div>
            <p>${producto.descripcion || ''}</p>
            <button class="btn" onclick="agregarAlCarrito(${producto.id})" 
                    ${producto.stock === 0 ? 'disabled' : ''}>
                ${producto.stock === 0 ? 'Sin Stock' : 'Agregar al Carrito'}
            </button>
        </div>
    `;
    
    return div;
}

function cargarProductosAdmin() {
    const grid = document.getElementById('admin-productos');
    grid.innerHTML = '';

    productos.forEach(producto => {
        const card = crearCardProductoAdmin(producto);
        grid.appendChild(card);
    });
}

function crearCardProductoAdmin(producto) {
    const div = document.createElement('div');
    div.className = 'producto-card';
    
    div.innerHTML = `
        <div class="producto-img" style="background-image: url('${producto.imagen || ''}')">
            ${!producto.imagen ? '🏷️' : ''}
        </div>
        <div class="producto-info">
            <h3>${producto.nombre}</h3>
            <div class="producto-precio">$${producto.precio.toFixed(2)}</div>
            <div class="producto-stock">Stock: ${producto.stock}</div>
            <p>${producto.descripcion || ''}</p>
            <div class="admin-actions">
                <button class="btn btn-secondary" onclick="editarProducto(${producto.id})">
                    ✏️ Editar
                </button>
                <button class="btn btn-danger" onclick="eliminarProducto(${producto.id})">
                    🗑️ Eliminar
                </button>
            </div>
        </div>
    `;
    
    return div;
}

// Funciones de modal
function abrirModalProducto(producto = null) {
    const modal = document.getElementById('modal-producto');
    const titulo = document.getElementById('modal-titulo');
    const form = document.getElementById('form-producto');
    
    if (producto) {
        titulo.textContent = 'Editar Producto';
        document.getElementById('nombre').value = producto.nombre;
        document.getElementById('precio').value = producto.precio;
        document.getElementById('stock').value = producto.stock;
        document.getElementById('descripcion').value = producto.descripcion || '';
        document.getElementById('imagen').value = producto.imagen || '';
        productoEditando = producto.id;
    } else {
        titulo.textContent = 'Agregar Producto';
        form.reset();
        productoEditando = null;
    }
    
    modal.style.display = 'block';
}

function cerrarModal() {
    document.getElementById('modal-producto').style.display = 'none';
    productoEditando = null;
}

// Funciones CRUD de productos
function guardarProducto(event) {
    event.preventDefault();
    
    const nombre = document.getElementById('nombre').value;
    const precio = parseFloat(document.getElementById('precio').value);
    const stock = parseInt(document.getElementById('stock').value);
    const descripcion = document.getElementById('descripcion').value;
    const imagen = document.getElementById('imagen').value;
    
    if (productoEditando) {
        // Editar producto existente
        const index = productos.findIndex(p => p.id === productoEditando);
        productos[index] = {
            ...productos[index],
            nombre,
            precio,
            stock,
            descripcion,
            imagen
        };
    } else {
        // Agregar nuevo producto
        const nuevoId = productos.length > 0 ? Math.max(...productos.map(p => p.id)) + 1 : 1;
        productos.push({
            id: nuevoId,
            nombre,
            precio,
            stock,
            descripcion,
            imagen
        });
    }
    
    cerrarModal();
    cargarProductosAdmin();
    cargarProductos();
}

function editarProducto(id) {
    const producto = productos.find(p => p.id === id);
    abrirModalProducto(producto);
}

function eliminarProducto(id) {
    if (confirm('¿Estás seguro de que quieres eliminar este producto?')) {
        productos = productos.filter(p => p.id !== id);
        cargarProductosAdmin();
        cargarProductos();
    }
}

// Funciones del carrito
function agregarAlCarrito(id) {
    const producto = productos.find(p => p.id === id);
    if (!producto || producto.stock === 0) return;
    
    const itemCarrito = carrito.find(item => item.id === id);
    
    if (itemCarrito) {
        if (itemCarrito.cantidad < producto.stock) {
            itemCarrito.cantidad++;
        }
    } else {
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            cantidad: 1
        });
    }
    
    actualizarContadorCarrito();
}

function abrirCarrito() {
    const modal = document.getElementById('modal-carrito');
    cargarCarrito();
    modal.style.display = 'block';
}

function cerrarCarrito() {
    document.getElementById('modal-carrito').style.display = 'none';
}

function cargarCarrito() {
    const container = document.getElementById('carrito-items');
    container.innerHTML = '';
    
    if (carrito.length === 0) {
        container.innerHTML = '<p>El carrito está vacío</p>';
        document.getElementById('carrito-total').textContent = '0.00';
        return;
    }
    
    let total = 0;
    
    carrito.forEach(item => {
        const div = document.createElement('div');
        div.className = 'cart-item';
        
        const subtotal = item.precio * item.cantidad;
        total += subtotal;
        
        div.innerHTML = `
            <div>
                <h4>${item.nombre}</h4>
                <div class="cantidad-control">
                    <button onclick="cambiarCantidad(${item.id}, -1)">-</button>
                    <span>${item.cantidad}</span>
                    <button onclick="cambiarCantidad(${item.id}, 1)">+</button>
                </div>
            </div>
            <div>
                <div>$${item.precio.toFixed(2)} c/u</div>
                <div><strong>$${subtotal.toFixed(2)}</strong></div>
                <button onclick="eliminarDelCarrito(${item.id})" style="background: #ff4444; color: white; border: none; padding: 0.3rem; border-radius: 5px; cursor: pointer; margin-top: 0.5rem;">
                    Eliminar
                </button>
            </div>
        `;
        
        container.appendChild(div);
    });
    
    document.getElementById('carrito-total').textContent = total.toFixed(2);
}

function cambiarCantidad(id, cambio) {
    const item = carrito.find(item => item.id === id);
    const producto = productos.find(p => p.id === id);
    
    if (!item || !producto) return;
    
    const nuevaCantidad = item.cantidad + cambio;
    
    if (nuevaCantidad <= 0) {
        eliminarDelCarrito(id);
    } else if (nuevaCantidad <= producto.stock) {
        item.cantidad = nuevaCantidad;
        cargarCarrito();
        actualizarContadorCarrito();
    }
}

function eliminarDelCarrito(id) {
    carrito = carrito.filter(item => item.id !== id);
    cargarCarrito();
    actualizarContadorCarrito();
}

function actualizarContadorCarrito() {
    const total = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    document.getElementById('cart-count').textContent = total;
}

function finalizarCompra() {
    if (carrito.length === 0) {
        alert('El carrito está vacío');
        return;
    }
    
    // Reducir stock de productos
    carrito.forEach(item => {
        const producto = productos.find(p => p.id === item.id);
        if (producto) {
            producto.stock -= item.cantidad;
        }
    });
    
    // Calcular total
    const total = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    
    alert(`¡Compra realizada con éxito!\nTotal: $${total.toFixed(2)}`);
    
    // Limpiar carrito
    carrito = [];
    actualizarContadorCarrito();
    cerrarCarrito();
    
    // Actualizar vistas
    cargarProductos();
    cargarProductosAdmin();
}

// Event listeners
document.getElementById('form-producto').addEventListener('submit', guardarProducto);

// Cerrar modales al hacer clic fuera
window.onclick = function(event) {
    const modalProducto = document.getElementById('modal-producto');
    const modalCarrito = document.getElementById('modal-carrito');
    
    if (event.target === modalProducto) {
        cerrarModal();
    }
    if (event.target === modalCarrito) {
        cerrarCarrito();
    }
}

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    cargarProductos();
    actualizarContadorCarrito();
});