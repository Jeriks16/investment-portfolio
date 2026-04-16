# Cartera de Inversiones Personal

Aplicación web para gestionar tu cartera de fondos de inversión, ETFs y acciones.

## Stack Tecnológico

- **Frontend**: React + TypeScript + Vite
- **Estilos**: Tailwind CSS
- **Gráficos**: Recharts
- **Base de datos**: Supabase (PostgreSQL)
- **Precios en tiempo real**: yahoo-finance2
- **Routing**: React Router v6

## Funcionalidades

- Gestión de posiciones (CRUD completo)
- Importación de posiciones desde CSV
- Actualización de precios en tiempo real desde Yahoo Finance
- Dashboard con KPIs de la cartera
- Gráficos de distribución y rentabilidad
- Comparativa con benchmark MSCI World

## Configuración

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar Supabase

1. Crea un proyecto en [Supabase](https://supabase.com)
2. Ejecuta el script `supabase/schema.sql` en el SQL Editor
3. Copia las credenciales en un archivo `.env`:

```bash
cp .env.example .env
```

Edita `.env` con tus credenciales:

```
VITE_SUPABASE_URL=tu_url_de_supabase
VITE_SUPABASE_ANON_KEY=tu_clave_anonima
```

### 3. Iniciar el servidor de desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## Estructura del Proyecto

```
src/
├── components/
│   ├── Dashboard.tsx       # Panel con KPIs
│   ├── Charts.tsx          # Gráficos con Recharts
│   ├── PositionTable.tsx   # Tabla de posiciones
│   ├── PositionForm.tsx    # Formulario de añadir/editar
│   └── CSVImport.tsx       # Importador de CSV
├── services/
│   └── positions.ts        # Funciones de la API de Supabase
├── lib/
│   ├── supabase.ts         # Cliente de Supabase
│   └── yahoo-finance.ts    # Integración con Yahoo Finance
├── types/
│   └── index.ts            # Tipos TypeScript
└── App.tsx                 # Componente principal
```

## Uso

### Añadir una posición manualmente

1. Haz clic en "+ Añadir" en el header
2. Rellena el formulario con los datos de tu posición
3. El ticker de Yahoo Finance es opcional pero recomendado para actualización automática de precios

### Importar posiciones desde CSV

1. Prepara un CSV con las columnas: `nombre`, `tipo`, `broker`, `precio_compra`, `unidades`
2. Columnas opcionales: `precio_actual`, `fecha`, `ticker`
3. Haz clic en "Importar CSV" y sube tu archivo

### Actualizar precios

Haz clic en "Actualizar precios" en el dashboard para obtener los últimos precios desde Yahoo Finance para todas las posiciones con ticker configurado.

## Formato de Tickers Yahoo Finance

- Acciones US: `AAPL`, `MSFT`, `GOOGL`
- ETFs US: `VOO`, `QQQ`, `VTI`
- ETFs Europa (en Londres): `VUAA.L`, `VWRL.L`
- Acciones España: `SAN.MC`, `IBE.MC`
