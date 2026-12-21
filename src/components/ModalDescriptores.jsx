import { useEffect, useState } from "react";
import { toast } from "sonner";
import Loading from "../pages/Loading";
import apiClient from "../lib/utils";
import { FaPlus } from "react-icons/fa";
import { useForm } from "react-hook-form";

const ModalDescriptores = ({ setOpenModal, competencia }) => {
    const [descriptores, setDescriptores] = useState([]);
    const [loading, setLoading] = useState(true);
    const { handleSubmit, register, formState: { errors, isSubmitting }, reset } = useForm();

    useEffect(() => {
        const fetchDescriptores = async () => {
            try {
                const response = await apiClient.get(`/competencias/descriptores/${competencia.idCompetencia}`);
                setDescriptores(response.data?.descriptores || []);
                setLoading(false);
            } catch (error) {
                toast.error('Error al cargar descriptores', {
                    description: 'No se pudieron obtener los descriptores asignados a la competencia'
                });
                setLoading(false);
            }
        };

        fetchDescriptores();
    }, [competencia.idCompetencia]);

    if (loading) {
        return <Loading message="Cargando descriptores..." />;
    }

    const onSubmit = async (data) => {
        try {
            const newDescriptor = { ...data, idCompetencia: Number(competencia.idCompetencia) }
            const response = await apiClient.post('/competencias/descriptores', newDescriptor)
            setDescriptores(prev => [...prev, response.data?.data]);
            reset();
        } catch (error) {
            toast.error("Error al crear el nuevo descriptor", {
                description: error.response?.data?.message || 'Ocurrio un error al crear el descriptor'
            })
        }
    }

    const isCreatedRecently = (createdAt) => {
        const createdDate = new Date(createdAt);
        const now = new Date();
        const timeDifference = now - createdDate;
        const oneMinute = 7 * 24 * 60 * 60 * 1000;
        return timeDifference < oneMinute;
    }

    return (
        <div className="fixed inset-0 bg-white/10 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-xl w-9/12 max-w-4xl max-h-[95vh] overflow-hidden shadow-2xl">
                <div className="bg-gradient-to-r from-zvioleta to-zvioletaopaco text-white p-6 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl">Descriptores Asignados - <strong>{competencia?.nombre}</strong></h2>
                        <p className="text-white/80">Lista de descriptores asignados a la competencia</p>
                    </div>
                    <button
                        onClick={() => setOpenModal({ modal: '', open: false })}
                        className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                        Cerrar
                    </button>
                </div>
                <div className="min-h-0 overflow-y-auto border-b border-gray-200 bg-gray-50 p-4 sm:p-6">
                    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
                        <div className="w-full">
                            <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700 mb-1">
                                Descripción del descriptor
                            </label>
                            <textarea
                                id="descripcion"
                                placeholder="Ingrese la descripción del descriptor"
                                className="w-full px-3 h-20 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-zvioleta/50 focus:border-zvioleta transition-all"
                                {...register("descripcion", {
                                    required: "La descripción es obligatoria",
                                    validate: value => value.trim().length > 0 || "La descripción no puede estar vacía"
                                })}
                            />
                            {errors.descripcion && (
                                <p className="mt-1 text-sm text-znaranja">{errors.descripcion.message}</p>
                            )}
                        </div>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-zvioleta px-5 py-2 text-white transition-colors hover:bg-zvioletaopaco disabled:cursor-not-allowed disabled:opacity-50 xl:w-auto"
                        >
                            <FaPlus className="text-sm" />
                            {isSubmitting ? "Agregando..." : "Agregar"}
                        </button>
                    </form>
                </div>
                <div className="overflow-y-auto max-h-96 p-6">
                    {descriptores?.length > 0 ? (
                        <ul className="list-disc pl-5 space-y-2">
                            {descriptores.map((descriptor) => (
                                <li key={descriptor.idDescriptor} className="text-gray-700">
                                    {descriptor.descripcion}
                                    {isCreatedRecently(descriptor.createdAt) && (
                                        <span className="inline-flex items-center gap-1 ml-2 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                            Nuevo
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-500">No hay descriptores asignados.</p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ModalDescriptores;