import { useEffect, useState } from "react";
import { FaArrowLeft, FaArrowRight, FaBuilding, FaSave, FaTimes } from "react-icons/fa";
import { toast } from "sonner";
import Loading from "../pages/Loading";
import apiClient from "../lib/utils";

const ModalEmpresas = ({ setOpenModal, competencia, onSaved }) => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [empresas, setEmpresas] = useState([]);
    const [empresasAsignadas, setEmpresasAsignadas] = useState([]);
    const [seleccionadasDisponibles, setSeleccionadasDisponibles] = useState([]);
    const [seleccionadasAsignadas, setSeleccionadasAsignadas] = useState([]);

    useEffect(() => {
        const fetchEmpresas = async () => {
            try {
                setLoading(true);
                const response = await apiClient.get("/empresas");
                setEmpresas(response.data?.data || []);
                setEmpresasAsignadas(competencia?.Empresas || []);
            } catch (error) {
                toast.error("Error al cargar las empresas", {
                    description: "No se pudieron obtener las empresas asignadas a la competencia"
                });
            } finally {
                setLoading(false);
            }
        };

        fetchEmpresas();
    }, [competencia?.idCompetencia]);

    const fnSeleccionarEmpresa = (idEmpresa, tipo) => {
        const setter = tipo === "disponible"
            ? setSeleccionadasDisponibles
            : setSeleccionadasAsignadas;

        setter(prev =>
            prev.includes(idEmpresa)
                ? prev.filter(id => id !== idEmpresa)
                : [...prev, idEmpresa]
        );
    };

    const fnAsignarEmpresas = () => {
        const nuevasEmpresas = empresasDisponibles.filter(
            empresa => seleccionadasDisponibles.includes(empresa.idEmpresa)
        );

        setEmpresasAsignadas(prev => [...prev, ...nuevasEmpresas]);
        setSeleccionadasDisponibles([]);
    };

    const fnQuitarEmpresas = () => {
        setEmpresasAsignadas(prev =>
            prev.filter(empresa => !seleccionadasAsignadas.includes(empresa.idEmpresa))
        );
        setSeleccionadasAsignadas([]);
    };

    const cerrarModal = () => setOpenModal({ modal: "", open: false });

    const guardarCambios = async () => {
        if (competencia?.idCompetencia == null) {
            toast.error("No se pudo identificar la competencia");
            return;
        }

        try {
            setSaving(true);
            const response = await apiClient.put(`/competencias/assignBusiness`, {
                idCompetencia: competencia.idCompetencia,
                empresas: empresasAsignadas.map(empresa => empresa.idEmpresa)
            });
            onSaved?.(empresasAsignadas);
            toast.success("Cambios guardados correctamente");
            const empresasResponse = response.data?.data
            const newEmpresas = empresas.filter(empresa => empresasResponse.some(e => e.idEmpresa === empresa.idEmpresa))
            setEmpresasAsignadas(newEmpresas)
            cerrarModal();
        } catch (error) {
            toast.error("Error al guardar las empresas", {
                description: error.response?.data?.message || "No se pudieron guardar los cambios"
            });
        } finally {
            setSaving(false);
        }
    };

    const empresasDisponibles = empresas.filter(
        empresa => !empresasAsignadas.some(asignada => asignada.idEmpresa === empresa.idEmpresa)
    );

    if (loading) {
        return <Loading message="Cargando empresas..." />;
    }

    const renderListaEmpresas = (lista, asignada) => (
        lista.length > 0 ? (
            <div className="space-y-2">
                {lista.sort((a, b) => a.nombre.localeCompare(b.nombre)).map(empresa => {
                    const seleccionadas = asignada ? seleccionadasAsignadas : seleccionadasDisponibles;
                    const seleccionada = seleccionadas.includes(empresa.idEmpresa);
                    const id = `${asignada ? "asignada" : "disponible"}-${empresa.idEmpresa}`;

                    return (
                        <label
                            key={empresa.idEmpresa}
                            htmlFor={id}
                            className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${seleccionada
                                    ? "border-zvioleta bg-zvioleta/5"
                                    : "border-gray-200 bg-white hover:border-zvioleta/40"
                                }`}
                        >
                            <input
                                id={id}
                                type="checkbox"
                                checked={seleccionada}
                                className="h-4 w-4 rounded border-gray-300 text-zvioleta focus:ring-zvioleta/50"
                                onChange={() =>
                                    fnSeleccionarEmpresa(
                                        empresa.idEmpresa,
                                        asignada ? "asignada" : "disponible"
                                    )
                                }
                            />
                            <span className="text-sm font-medium text-gray-700">{empresa.nombre}</span>
                        </label>
                    );
                })}
            </div>
        ) : (
            <p className="rounded-lg border border-dashed border-gray-300 bg-white px-4 py-8 text-center text-sm text-gray-500">
                {asignada ? "No hay empresas asignadas." : "No hay empresas disponibles."}
            </p>
        )
    );

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-empresas-title"
                className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <header className="flex items-center justify-between bg-gradient-to-r from-zvioleta to-zvioletaopaco px-6 py-5 text-white">
                    <div className="flex items-center gap-3">
                        <span className="rounded-xl bg-white/15 p-3">
                            <FaBuilding aria-hidden="true" />
                        </span>
                        <div>
                            <h2 id="modal-empresas-title" className="text-xl font-semibold">
                                Gestionar empresas
                            </h2>
                            <p className="mt-1 text-sm text-white/80">
                                Asigna empresas a {competencia?.nombre || "esta competencia"}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={cerrarModal}
                        aria-label="Cerrar"
                        className="rounded-lg p-2 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
                    >
                        <FaTimes aria-hidden="true" />
                    </button>
                </header>

                <div className="flex flex-col min-h-0 flex-1 gap-4 overflow-y-auto bg-gray-50 p-5 md:flex-row">
                    <section className="w-full rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="font-semibold text-gray-800">Disponibles</h3>
                            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                                {empresasDisponibles.length}
                            </span>
                        </div>
                        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                            {renderListaEmpresas(empresasDisponibles, false)}
                        </div>
                    </section>

                    <div className="flex flex-row items-center justify-center gap-3 md:flex-col">
                        <button
                            type="button"
                            onClick={fnAsignarEmpresas}
                            disabled={seleccionadasDisponibles.length === 0}
                            className="flex items-center gap-2 rounded-lg bg-zvioleta px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zvioletaopaco disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <span className="hidden md:inline">Asignar</span>
                            <FaArrowRight className="md:hidden" aria-hidden="true" />
                            <FaArrowRight className="hidden md:inline" aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            onClick={fnQuitarEmpresas}
                            disabled={seleccionadasAsignadas.length === 0}
                            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <FaArrowLeft aria-hidden="true" />
                            <span>Quitar</span>
                        </button>
                    </div>

                    <section className="w-full rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="font-semibold text-gray-800">Asignadas</h3>
                            <span className="rounded-full bg-zvioleta/10 px-2.5 py-1 text-xs font-medium text-zvioleta">
                                {empresasAsignadas.length}
                            </span>
                        </div>
                        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                            {renderListaEmpresas(empresasAsignadas, true)}
                        </div>
                    </section>
                </div>

                <footer className="flex flex-col-reverse gap-3 border-t border-gray-200 bg-white px-6 py-4 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={cerrarModal}
                        disabled={saving}
                        className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={guardarCambios}
                        disabled={saving}
                        className="flex items-center justify-center gap-2 rounded-lg bg-zvioleta px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zvioletaopaco disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <FaSave aria-hidden="true" />
                        {saving ? "Guardando..." : "Guardar cambios"}
                    </button>
                </footer>
            </section>
        </div>
    );
};

export default ModalEmpresas;
