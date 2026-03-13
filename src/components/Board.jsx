import { useState } from 'react';
import { Rnd } from 'react-rnd';
import { v4 as uuidv4 } from 'uuid';
import DOMPurify from 'dompurify';
import './Board.css';

const Board = () => {
    const [items, setItems] = useState([]);
    const [selectedItemId, setSelectedItemId] = useState(null);
    const [showToolbar, setShowToolbar] = useState(false); // controle da toolbar
    const [showModal, setShowModal] = useState(false);     // controle do modal de anotação
    const [noteText, setNoteText] = useState('');
    const [isHtml, setIsHtml] = useState(false);           // se o conteúdo é HTML

    // Adiciona imagem
    const addImage = (file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const newItem = {
                id: uuidv4(),
                type: 'image',
                content: e.target.result,
                x: 50,
                y: 50,
                width: 200,
                height: 150,
            };
            setItems([...items, newItem]);
        };
        reader.readAsDataURL(file);
    };

    // Adiciona anotação (texto ou HTML)
    const addNote = () => {
        if (!noteText.trim()) return;
        const newItem = {
            id: uuidv4(),
            type: 'note',
            content: noteText,
            isHtml: isHtml,               // salva se é HTML
            x: 100,
            y: 100,
            width: 200,
            height: 150,
        };
        setItems([...items, newItem]);
        setNoteText('');
        setIsHtml(false);
        setShowModal(false);
    };

    const deleteItem = (id) => {
        setItems(items.filter(item => item.id !== id));
        if (selectedItemId === id) setSelectedItemId(null);
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            addImage(file);
        } else {
            alert('Por favor, selecione uma imagem.');
        }
        e.target.value = null;
    };

    const updateItem = (id, updates) => {
        setItems(items.map(item => item.id === id ? { ...item, ...updates } : item));
    };

    // Renderiza o conteúdo da anotação (texto simples ou HTML sanitizado)
    const renderNoteContent = (content, isHtml) => {
        if (isHtml) {
            return <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }} />;
        }
        return <div className="note-text">{content}</div>;
    };

    return (
        <div className="board-container">
            {/* Botão flutuante para abrir/fechar a toolbar */}
            <button className="menu-toggle" onClick={() => setShowToolbar(!showToolbar)}>
                {showToolbar ? '✕' : '☰'}
            </button>

            {/* Toolbar (aparece condicionalmente) */}
            {showToolbar && (
                <div className="board-toolbar">
                    <label className="btn">
                        Anexar Foto
                        <input type="file" accept="image/*" onChange={handleFileUpload} hidden />
                    </label>
                    <button className="btn" onClick={() => setShowModal(true)}>Criar Anotação</button>
                </div>
            )}

            {/* Quadro de avisos */}
            <div className="board" onClick={() => setSelectedItemId(null)}>
                {items.map((item) => (
                    <Rnd
                        key={item.id}
                        size={{ width: item.width, height: item.height }}
                        position={{ x: item.x, y: item.y }}
                        onDragStop={(e, d) => updateItem(item.id, { x: d.x, y: d.y })}
                        onResizeStop={(e, direction, ref, delta, position) => {
                            updateItem(item.id, {
                                width: ref.style.width,
                                height: ref.style.height,
                                ...position,
                            });
                        }}
                        bounds=".board"
                        dragHandleClassName="drag-handle"
                        onClick={(e) => {
                            e.stopPropagation();
                            setSelectedItemId(item.id);
                        }}
                    >
                        {/* Botão deletar - só aparece se selecionado */}
                        {selectedItemId === item.id && (
                            <button
                                className="delete-btn"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    deleteItem(item.id);
                                }}
                            >
                                ✕
                            </button>
                        )}

                        {/* Alça de arrasto - só aparece se selecionado */}
                        {selectedItemId === item.id && <div className="drag-handle" />}

                        {/* Conteúdo */}
                        {item.type === 'image' ? (
                            <img src={item.content} alt="anexo" className="board-image" />
                        ) : (
                            <div className="board-note">
                                {renderNoteContent(item.content, item.isHtml)}
                            </div>
                        )}
                    </Rnd>
                ))}
            </div>

            {/* Modal para criar anotação */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>Nova Anotação</h3>
                        <textarea
                            value={noteText}
                            onChange={(e) => setNoteText(e.target.value)}
                            placeholder="Digite o texto da anotação... (pode usar tags HTML se marcado abaixo)"
                            rows="6"
                        />
                        <label className="html-checkbox">
                            <input
                                type="checkbox"
                                checked={isHtml}
                                onChange={(e) => setIsHtml(e.target.checked)}
                            />
                            Interpretar como HTML
                        </label>
                        <div className="modal-actions">
                            <button onClick={addNote}>Adicionar</button>
                            <button onClick={() => setShowModal(false)}>Cancelar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Board;