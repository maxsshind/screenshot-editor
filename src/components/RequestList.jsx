import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import EditCard from './EditCard';

export default function RequestList({
  requests,
  onReorder,
  onUpdate,
  onDelete,
  onDuplicate,
}) {
  function handleDragEnd(result) {
    if (!result.destination) return;
    onReorder(result.source.index, result.destination.index);
  }

  if (requests.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-text-muted">
        <div className="text-center space-y-2">
          <p className="text-lg">No edits yet</p>
          <p className="text-sm">Add an edit or paste a screenshot (Ctrl+V)</p>
        </div>
      </div>
    );
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="requests">
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="flex-1 overflow-y-auto p-6 space-y-4"
          >
            {requests.map((req, index) => (
              <Draggable key={req.id} draggableId={req.id} index={index}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    className={snapshot.isDragging ? 'opacity-90' : ''}
                  >
                    <EditCard
                      request={req}
                      index={index}
                      onUpdate={(updates) => onUpdate(req.id, updates)}
                      onDelete={() => onDelete(req.id)}
                      onDuplicate={() => onDuplicate(req.id)}
                      dragHandleProps={provided.dragHandleProps}
                    />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}
