import { useEffect, useState } from "react"
import apiClient from "../lib/utils"
import { toast } from "sonner"
import { FaPlus, FaSave } from "react-icons/fa"
import { useForm } from "react-hook-form"

const ModalNiveles = ({ setOpenModal, competencia }) => {
    const [niveles, setNiveles] = useState([])
    const [nivelCompetencia, setNivelCompetencia] = useState([])

    const { handleSubmit, register, formState: { errors, isSubmitting }, reset } = useForm();
    const { handleSubmit: handleSubmitFilter, register: registerFilter, formState: { errors: errorsFilter, isSubmitting: isSubmittingFilter }, reset: resetFilter } = useForm();


    useEffect(() => {
        const getNiveles = async () => {
            try {
                const response = await apiClient.get("/usuarios/nivelcargos")
                setNiveles(response.data?.data || [])
            } catch (error) {
                toast.error("Ocurrio un error al cargar los niveles de cargo")
            }
        }
        getNiveles()
    }, [])

    useEffect(() => {
        const getNivelByCompetency = async () => {
            try {
                const response = await apiClient.get(`/usuarios/nivelcargos/${competencia.idCompetencia}`)
                setNivelCompetencia(response.data?.data || [])
            } catch (error) {
                toast.error("Ocurrio un error al cargar los niveles de cargo")
            }
        }
        getNivelByCompetency()
    }, [competencia.idCompetencia])

    const onSubmit = async (data) => {
        try {
            const newNivel = await apiClient.post('/usuarios/nivelcargos', data)
            setNiveles(prev => [...prev, newNivel.data?.data])
            toast.success("Nivel de cargo creado correctamente")
            reset();
        } catch (error) {
            toast.error("Error al crear nivel de cargo")
        }
    }

    const filtrarIdentificadores = async (data) => {
        const { identificadores } = data;

        // Convertir el texto en una lista de números
        const listIdentificadores = identificadores
            .trim()
            .split(",")
            .map(id => Number(id.trim()))
            .filter(id => Number.isInteger(id) && id > 0);

        if (listIdentificadores.length === 0) {
            toast.error("Debe ingresar identificadores válidos");
            return;
        }

        // Crear un Set con los identificadores existentes
        const idsExistentes = new Set(
            niveles.map(nivel => Number(nivel.idNivelCargo))
        );

        // Niveles que coinciden
        const asignar = niveles.filter(nivel =>
            listIdentificadores.includes(Number(nivel.idNivelCargo))
        );
        setNivelCompetencia(prev => [...prev, ...asignar])

        // Identificadores que NO existen
        const noEncontrados = listIdentificadores.filter(
            id => !idsExistentes.has(id)
        );

        if (noEncontrados.length > 0) {
            toast.error(`Los identificadores ${noEncontrados.join(",")} NO existen!`)
        }
    };

    const seleccionarNiveles = (nivel) => {
        setNivelCompetencia(prev => {
            const seleccionado = prev.some(
                n => Number(n.idNivelCargo) === Number(nivel.idNivelCargo)
            )
            return seleccionado
                ? prev.filter(n => Number(n.idNivelCargo) !== Number(nivel.idNivelCargo))
                : [...prev, nivel]
        })
    }

    const guardarCambios = async () => {
        try {
            const niveles = {
                idCompetencia: competencia.idCompetencia,
                niveles: nivelCompetencia.map(nivel => nivel.idNivelCargo)
            }
            const response = await apiClient.post("/competencias/asignarCompCargo", niveles)
            toast.success(`Operacion realizada exitosamente ${response.data?.data?.message}`)
            resetFilter()
            setOpenModal({ modal: '', open: false })
        }
        catch (error) {
            toast.error("Error al asignar los niveles de cargos")
        }

    }

    return (
        <div className="fixed inset-0 bg-white/10 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-xl w-9/12 max-w-4xl max-h-[95vh] overflow-hidden shadow-2xl">
                <div className="bg-gradient-to-r from-zvioleta to-zvioletaopaco text-white p-6 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">Niveles de Cargo Asignados</h2>
                        <p className="text-white/80">Lista de nivels de cargo asignados a la competencia</p>
                    </div>
                    <button
                        onClick={() => setOpenModal({ modal: '', open: false })}
                        className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                        Cerrar
                    </button>
                </div>
                <div className="grid grid-cols-1 gap-4 border-b border-gray-200 bg-gray-50 p-4 sm:p-6 lg:grid-cols-2">
                    <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <div className="mb-4">
                            <h3 className="font-semibold text-gray-800">Crear nivel de cargo</h3>
                            <p className="mt-1 text-sm text-gray-500">Agrega un nuevo nivel al catálogo.</p>
                        </div>
                        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                            <div className="min-w-0 flex-1">
                                <label htmlFor="nombre" className="mb-1 block text-sm font-medium text-gray-700">
                                    Nombre del nivel
                                </label>
                                <input
                                    id="nombre"
                                    placeholder="Ingrese el nombre del nivel"
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 transition-all focus:border-zvioleta focus:ring-2 focus:ring-zvioleta/50"
                                    {...register("nombre", {
                                        required: "El nombre es obligatorio",
                                        validate: value => {
                                            const nombre = value.trim()
                                            if (!nombre) return "El nombre es obligatorio"

                                            const tokens = nombre.split(",").map(id => id.trim())
                                            const esListaDeIds = tokens.every(
                                                id => /^\d+$/.test(id) && Number(id) > 0
                                            )
                                            return !esListaDeIds || "Ingresa un nombre, no una lista de IDs."
                                        }
                                    })}
                                />
                                {errors.nombre && (
                                    <p className="mt-1 text-sm text-znaranja">{errors.nombre.message}</p>
                                )}
                            </div>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-zvioleta px-5 py-2 text-white transition-colors hover:bg-zvioletaopaco disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <FaPlus className="text-sm" />
                                {isSubmitting ? "Agregando..." : "Agregar"}
                            </button>
                        </form>
                    </section>
                    <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <div className="mb-4">
                            <h3 className="font-semibold text-gray-800">Seleccionar por identificadores</h3>
                            <p className="mt-1 text-sm text-gray-500">Ingresa uno o varios IDs separados por comas.</p>
                        </div>
                        <form onSubmit={handleSubmitFilter(filtrarIdentificadores)} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                            <div className="min-w-0 flex-1">
                                <label htmlFor="identificadores" className="mb-1 block text-sm font-medium text-gray-700">
                                    IDs de niveles
                                </label>
                                <input
                                    id="identificadores"
                                    placeholder="Ejemplo: 1, 2, 3"
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 transition-all focus:border-zvioleta focus:ring-2 focus:ring-zvioleta/50"
                                    {...registerFilter("identificadores", {
                                        required: "Los identificadores son obligatorios"
                                    })}
                                />
                                {errorsFilter.identificadores && (
                                    <p className="mt-1 text-sm text-znaranja">{errorsFilter.identificadores.message}</p>
                                )}
                            </div>
                            <button
                                type="submit"
                                disabled={isSubmittingFilter}
                                className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-zvioleta px-5 py-2 text-white transition-colors hover:bg-zvioletaopaco disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <FaPlus className="text-sm" />
                                {isSubmittingFilter ? "Validando..." : "Validar"}
                            </button>
                        </form>
                    </section>
                </div>
                <div className="max-h-96 space-y-2 overflow-y-auto p-4">
                    <section className="space-y-2">
                        {
                            niveles.length > 0 ? (
                                niveles.map(nivel => {
                                    const seleccionada = nivelCompetencia.some(n => n.idNivelCargo == nivel.idNivelCargo)
                                    const ids = `nivel-${nivel.idNivelCargo}`
                                    return <label htmlFor={ids} key={nivel.idNivelCargo}
                                        className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${seleccionada
                                            ? "border-zvioleta bg-zvioleta/5"
                                            : "border-gray-200 bg-white hover:border-zvioleta/40"
                                            }`}
                                    >

                                        <input type="checkbox" checked={seleccionada}
                                            id={ids}
                                            className="h-4 w-4 rounded border-gray-300 text-zvioleta focus:ring-zvioleta/50"
                                            onChange={() => seleccionarNiveles(nivel)}
                                        />
                                        <span className="text-sm font-medium text-gray-700">{nivel.idNivelCargo} - {nivel.nombre}</span>
                                    </label>
                                }
                                )
                            ) :
                                <p>No hay Niveles de cargo</p>
                        }
                    </section>
                </div>
                <footer className="flex flex-col-reverse gap-3 border-t border-gray-200 bg-white px-6 py-4 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                        onClick={() => setOpenModal({ modal: '', open: false })}
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        className="flex items-center justify-center gap-2 rounded-lg bg-zvioleta px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zvioletaopaco disabled:cursor-not-allowed disabled:opacity-50"
                        onClick={guardarCambios}
                    >
                        <FaSave aria-hidden="true" />
                        {false ? "Guardando..." : "Guardar cambios"}
                    </button>
                </footer>
            </div>
        </div>
    )
}

export default ModalNiveles
