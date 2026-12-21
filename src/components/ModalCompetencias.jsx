import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import Loading from '../pages/Loading';
import ModalDescriptores from './ModalDescriptores';
import apiClient from '../lib/utils';
import { useForm } from 'react-hook-form';
import { FaBuilding, FaListAlt, FaPlus } from 'react-icons/fa';
import { FaListCheck } from 'react-icons/fa6';
import ModalEmpresas from './ModalEmpresas';
import ModalNiveles from './ModalNiveles';


const ModalCompetencias = ({ setOpenEval, idEvaluacion, setCurrentEval }) => {

    const [competencias, setCompetencias] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [openModal, setOpenModal] = useState({ modal: '', open: false });
    const [currentCompetencia, setCurrentCompetencia] = useState(null);

    const [tiposCompetencias, setTiposCompetencias] = useState([]);
    const { handleSubmit, register, reset, formState: { errors, isSubmitting } } = useForm();

    useEffect(() => {
        const fetchCompetencias = async () => {
            try {
                const [competenciasResponse, tiposResponse, resCompetenciasAsignadas] = await Promise.all([
                    apiClient.get(`/competencias`),
                    apiClient.get('/competencias/tipo'),
                    apiClient.get(`/competencias/${idEvaluacion}`)
                ]);


                const competenciasData = competenciasResponse.data?.data || [];
                const tiposData = tiposResponse.data?.data || [];
                const competenciasAsignadasData = resCompetenciasAsignadas.data?.data || []

                const competenciasProcesar = competenciasData.map((competencia) => ({
                    ...competencia,
                    isAssigned: competenciasAsignadasData?.some((asignada) => asignada.idCompetencia === competencia.idCompetencia),
                    tipo: tiposData.find((tipo) => tipo.idTipo === competencia.idTipo)
                }));
                setTiposCompetencias(tiposData);
                setCompetencias(competenciasProcesar);
            } catch (error) {
                toast.error('Error al cargar competencias', {
                    description: 'No se pudieron obtener las competencias'
                });
            }
        };

        fetchCompetencias();

    }, []);

    if (competencias.length === 0) {
        return Loading({ message: 'Cargando competencias...' });
    }


    const handleCheckboxChange = (idCompetencia, isChecked) => {
        setCompetencias((prevCompetencias) =>
            prevCompetencias.map((competencia) =>
                competencia.idCompetencia === idCompetencia
                    ? { ...competencia, isAssigned: isChecked }
                    : competencia
            )
        );
    }

    const asigarCompetencias = async () => {
        const competenciasSeleccionadas = competencias.filter((competencia) => competencia.isAssigned);
        try {
            const dataRequest = {
                idEvaluacion: Number(idEvaluacion),
                competencias: competenciasSeleccionadas.map((competencia) => competencia.idCompetencia)
            }
            const result = await apiClient.post(`/competencias/assignEvaluation`, dataRequest)
            if (result.status != 200) {
                toast.error(result)
                return
            }
            toast.success('Competencias asignadas correctamente', {
                description: 'Las competencias han sido asignadas exitosamente'
            });
            setCurrentEval((prevEval) => ({
                ...prevEval,
                Competencias: competenciasSeleccionadas
            }));
            setOpenEval({ open: false, modo: 'crear' });
        } catch (error) {
            toast.error('Error al asignar competencias', {
                description: 'No se pudieron asignar las competencias'
            });
        }
    };


    const onSubmit = async (data) => {
        try {
            const competenciaData = {
                nombre: data.nombre,
                descripcion: data.descripcion,
                idTipo: Number(data.idTipo),
                idEvaluacion: Number(idEvaluacion)
            };
            const response = await apiClient.post('/competencias', competenciaData);
            const newCompetencia = response.data?.data;

            setCompetencias((prev) => [...prev, { ...newCompetencia, isAssigned: true, tipo: tiposCompetencias.find((tipo) => tipo.idTipo === newCompetencia.idTipo) }]);
            reset();
            toast.success('Competencia agregada correctamente', {
                description: 'La competencia ha sido agregada exitosamente'
            });
        } catch (error) {
            toast.error('Error al agregar competencia', {
                description: 'No se pudo agregar la competencia'
            });
        }
    }

    const contadorAsignadas = competencias?.filter((competencia) => competencia.isAssigned).length;

    const actualizarEmpresasCompetencia = (empresasActualizadas) => {
        setCurrentCompetencia(prev => prev ? { ...prev, Empresas: empresasActualizadas } : prev);
        setCompetencias(prev => prev.map(item =>
            item.idCompetencia === currentCompetencia?.idCompetencia
                ? { ...item, Empresas: empresasActualizadas }
                : item
        ));
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-7xl max-h-[95vh] overflow-hidden shadow-2xl">
                {/* Header */}
                <div className="bg-gradient-to-r from-zvioleta to-zvioletaopaco text-white p-6">
                    <div className="flex items-center justify-between">
                        <div className="flex flex-col w-full">
                            <h1 className="text-2xl font-bold">Asignar Competencias</h1>
                            <p className="text-white/90 text-sm">Selecciona usuarios para asignar evaluaciones</p>
                        </div>

                        <div className="flex flex-col w-full sm:flex-row sm:items-center sm:justify-end gap-2 mt-4 sm:mt-0">
                            <span>{contadorAsignadas} seleccionadas</span>
                            <div className="w-full sm:w-auto">
                                <input type="text" id="search" placeholder="Buscar competencias..."
                                    className="w-full px-3 py-2 rounded-lg focus:ring-2 focus:ring-zvioleta focus:border-zvioleta bg-white/20 placeholder:text-white text-white border-zvioleta border-none"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="w-full flex gap-2 sm:w-auto">
                                <button
                                    className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    onClick={asigarCompetencias}
                                >
                                    Guardar
                                </button>
                                <button
                                    className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors"
                                    onClick={() => setOpenEval({ open: false, modo: 'crear' })}
                                >
                                    Cerrar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                {/* Body tipo tabla para selección */}
                <div className="min-h-0 overflow-y-auto border-b border-gray-200 bg-gray-50 p-4 sm:p-6">
                    <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 items-end gap-4 md:grid-cols-2 xl:grid-cols-[minmax(200px,1fr)_minmax(280px,1.5fr)_minmax(220px,0.9fr)_auto]">
                        <div className="w-full">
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
                            {errors.nombre && (
                                <p className="mt-1 text-sm text-znaranja">{errors.nombre.message}</p>
                            )}
                        </div>
                        <div className="w-full">
                            <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700 mb-1">
                                Descripción
                            </label>
                            <input
                                type="text"
                                id="descripcion"
                                placeholder="Ingrese la descripción del tipo"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-zvioleta/50 focus:border-zvioleta transition-all"
                                {...register("descripcion")}
                            // Se debe agregar pero no es obligatorio, por lo que no se valida
                            />
                        </div>
                        <div className="w-full md:col-span-1">
                            <label htmlFor="idTipo" className="block text-sm font-medium text-gray-700 mb-1">
                                Tipo de Competencia
                            </label>
                            <select
                                id="idTipo"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-zvioleta/50 focus:border-zvioleta transition-all"
                                {...register("idTipo", {
                                    required: "El tipo es obligatorio",
                                    validate: value => value !== "" || "Debe seleccionar un tipo de competencia"
                                })}
                            >
                                <option value="">Seleccione un tipo</option>
                                {tiposCompetencias?.map(tipo => (
                                    <option key={tipo.idTipo} value={tipo.idTipo}>{tipo.idTipo} - {tipo.nombre}</option>
                                ))}
                            </select>
                            {errors.idTipo && (
                                <p className="mt-1 text-sm text-znaranja">{errors.idTipo.message}</p>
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
                <div className="p-3 overflow-y-auto max-h-[75vh]">
                    <div className="overflow-x-auto">
                        {/* Filtros */}

                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        ¿Asignar?
                                    </th>
                                    <th scope="col" className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        ID
                                    </th>
                                    <th scope="col" className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Competencia
                                    </th>
                                    <th scope="col" className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Tipo de Competencia
                                    </th>
                                    <th scope="col" className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Acciones
                                    </th>

                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {competencias.sort((a, b) => Number(b.isAssigned) - Number(a.isAssigned)).filter((competencia) =>
                                    competencia.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    competencia?.Empresas?.some((empresa) => empresa.nombre.toLowerCase().includes(searchTerm.toLowerCase()))
                                ).map((competencia) => (
                                    <tr key={competencia.idCompetencia}>
                                        <td className="px-2 py-2 whitespace-nowrap text-sm text-center text-gray-900">
                                            <input
                                                type="checkbox"
                                                id={competencia.idCompetencia}
                                                name={competencia.idCompetencia}
                                                value={competencia.idCompetencia}
                                                className="h-4 w-4 text-zvioleta focus:ring-zvioleta border-gray-300 rounded"
                                                defaultChecked={competencia.isAssigned}
                                                onChange={(e) => handleCheckboxChange(competencia.idCompetencia, e.target.checked)}
                                            />
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900">
                                            {competencia.idCompetencia}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <label htmlFor={competencia.idCompetencia} className="ml-2 text-sm font-medium text-gray-900">
                                                    {competencia.nombre}
                                                </label>
                                            </div>
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-900">
                                            {competencia.tipo ? `${competencia.tipo.nombre}` : 'N/A'}
                                        </td>
                                        <td className="px-2 py-2 whitespace-nowrap">
                                            {/* 3 botones para gestionar [Descriptores, Empresas, Niveles de Cargo] */}
                                            <div className="flex gap-3">

                                                {/* Descriptores */}
                                                <button
                                                    className="group relative p-2 text-zvioleta hover:bg-zvioleta/10 rounded-md"
                                                    onClick={() => {
                                                        setCurrentCompetencia(competencia);
                                                        setOpenModal({ modal: 'descriptores', open: true });
                                                    }}
                                                >
                                                    <FaListAlt />

                                                    <span className="absolute left-full top-1/2 -translate-y-1/2 ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap pointer-events-none z-20">
                                                        Descriptores
                                                    </span>
                                                </button>

                                                {/* Empresas */}
                                                <button
                                                    className="group relative p-2 text-znaranja hover:bg-znaranja/10 rounded-md"
                                                    onClick={() => {
                                                        setCurrentCompetencia(competencia);
                                                        setOpenModal({ modal: 'empresas', open: true });
                                                    }}
                                                >
                                                    <FaBuilding />

                                                    <span className="absolute left-full top-1/2 -translate-y-1/2 ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap pointer-events-none z-20">
                                                        Empresas
                                                    </span>
                                                </button>

                                                {/* Niveles */}
                                                <button
                                                    className="group relative p-2 text-zverde hover:bg-zverde/10 rounded-md"
                                                    onClick={() => {
                                                        setCurrentCompetencia(competencia);
                                                        setOpenModal({ modal: 'niveles', open: true })
                                                    }}
                                                >
                                                    <FaListCheck />

                                                    <span className="absolute left-full top-1/2 -translate-y-1/2 ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap pointer-events-none z-20">
                                                        Niveles
                                                    </span>
                                                </button>

                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            {openModal.open && openModal.modal == 'descriptores' && currentCompetencia && (
                <ModalDescriptores
                    competencia={currentCompetencia}
                    setOpenModal={setOpenModal}
                />
            )}
            {
                openModal.open && openModal.modal == 'empresas' && currentCompetencia && (
                    <ModalEmpresas
                        competencia={currentCompetencia}
                        setOpenModal={setOpenModal}
                        onSaved={actualizarEmpresasCompetencia}
                    />
                )
            }
            {
                openModal.open && openModal.modal == 'niveles' && currentCompetencia && (
                    <ModalNiveles
                        competencia={currentCompetencia}
                        setOpenModal={setOpenModal}
                    />
                )
            }
        </div>
    );
}

export default ModalCompetencias