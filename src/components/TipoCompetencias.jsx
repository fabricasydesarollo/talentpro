import { useEffect, useState } from "react"
import apiClient from "../lib/utils"
import { toast } from "sonner"
import { useForm } from "react-hook-form"
import { FaPlus, FaList, FaTimes } from "react-icons/fa"

const TipoCompetencias = ({ setOpenEval }) => {
    const [tiposCompetencias, setTiposCompetencias] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")
    const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm()

    useEffect(() => {
        apiClient.get(`/competencias/tipo`)
            .then(response => {
                setTiposCompetencias(response.data?.data || [])
            }
            )
            .catch(error => {
                toast.error("Error al obtener los tipos de competencias", {
                    description: error.response?.data?.message || "No fue posible cargar la información"
                })
            })
            .finally(() => setLoading(false))
    }, [])

    const onSubmit = async (data) => {
        try {
            const response = await apiClient.post(`/competencias/tipo`, {
                nombre: data.nombre.trim()
            })
            toast.success("Tipo de competencia agregado exitosamente")
            setTiposCompetencias(prev => [...prev, response.data?.data])
            reset()
        } catch (error) {
            toast.error("Error al agregar tipo de competencia", {
                description: error.response?.data?.message || "No fue posible guardar el registro"
            })
        }
    }

    const filteredTipos = tiposCompetencias.filter(tipo =>
        tipo.nombre?.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-7xl max-h-[95vh] overflow-hidden shadow-2xl">
                {/* Header Section */}
                <div className="bg-gradient-to-r from-zvioleta to-zvioletaopaco text-white p-6 rounded-xl">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <FaList className="text-2xl" />
                            <div>
                                <h1 className="text-2xl font-bold">Tipos de Competencias</h1>
                                <p className="text-white/90 text-sm">Administra los tipos de competencias</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 flex-col sm:flex-row">
                            <button
                                onClick={() => setOpenEval({ open: false, modo: '' })}
                                className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors"
                            >
                                <FaTimes className="text-sm" />
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
                <div className="w-full bg-white rounded-lg shadow-sm border border-gray-200 overflow-y-auto max-h-[70vh]">
                    <div className="p-6 bg-gray-50 border-b border-gray-200">
                        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col sm:flex-row gap-4 items-end">
                            <div className="flex-1 w-full">
                                <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 mb-1">
                                    Nombre
                                </label>
                                <input
                                    type="text"
                                    id="nombre"
                                    placeholder="Ingrese el nombre del tipo"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-zvioleta/50 focus:border-zvioleta transition-all"
                                    {...register("nombre", {
                                        required: "El nombre es obligatorio",
                                        validate: value => value.trim().length > 0 || "El nombre no puede estar vacío"
                                    })}
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-zvioleta hover:bg-zvioletaopaco text-white px-5 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <FaPlus className="text-sm" />
                                {isSubmitting ? "Agregando..." : "Agregar"}
                            </button>
                        </form>
                    </div>

                    <div className="p-6">
                        {loading ? (
                            <div className="text-center py-12 text-gray-500">Cargando tipos de competencias...</div>
                        ) : filteredTipos.length === 0 ? (
                            <div className="text-center py-12">
                                <FaList className="text-gray-300 text-5xl mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">
                                    {search ? "No se encontraron resultados" : "No hay tipos de competencias registrados"}
                                </h3>
                                <p className="text-gray-500">
                                    {search ? "Prueba con otro término de búsqueda" : "Agrega el primer tipo usando el formulario"}
                                </p>
                            </div>
                        ) : (
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-3 text-left font-medium text-gray-900 w-24">ID</th>
                                        <th className="px-6 py-3 text-left font-medium text-gray-900">Nombre</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {filteredTipos.map(tipo => (
                                        <tr key={tipo.idTipo} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 font-medium text-gray-900">{tipo.idTipo}</td>
                                            <td className="px-6 py-4 text-gray-700">{tipo.nombre}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default TipoCompetencias