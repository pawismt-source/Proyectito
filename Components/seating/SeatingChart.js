import React, { useState, useEffect } from 'react';
import { Guest, SeatingArrangement } from "@/entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Users, Plus, RotateCw, Save } from "lucide-react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

export default function SeatingChart() {
  const [guests, setGuests] = useState([]);
  const [seatingArrangements, setSeatingArrangements] = useState([]);
  const [tables, setTables] = useState([]);
  const [unassignedGuests, setUnassignedGuests] = useState([]);
  const [newTableName, setNewTableName] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [guestList, arrangements] = await Promise.all([
        Guest.list(),
        SeatingArrangement.list()
      ]);
      
      const attendingGuests = guestList.filter(g => g.rsvp_status === 'attending');
      setGuests(attendingGuests);
      setSeatingArrangements(arrangements);
      
      // Group arrangements by table
      const tableGroups = {};
      arrangements.forEach(arr => {
        if (!tableGroups[arr.table_number]) {
          tableGroups[arr.table_number] = {
            number: arr.table_number,
            name: arr.table_name || `Table ${arr.table_number}`,
            guests: []
          };
        }
        const guest = attendingGuests.find(g => g.id === arr.guest_id);
        if (guest) {
          tableGroups[arr.table_number].guests.push({
            ...guest,
            arrangementId: arr.id,
            seatPosition: arr.seat_position
          });
        }
      });
      
      const tableList = Object.values(tableGroups).sort((a, b) => a.number - b.number);
      setTables(tableList);
      
      // Find unassigned guests
      const assignedGuestIds = arrangements.map(arr => arr.guest_id);
      const unassigned = attendingGuests.filter(g => !assignedGuestIds.includes(g.id));
      setUnassignedGuests(unassigned);
      
    } catch (error) {
      console.error('Error loading seating data:', error);
    }
  };

  const addNewTable = () => {
    if (!newTableName.trim()) return;
    
    const newTableNumber = Math.max(...tables.map(t => t.number), 0) + 1;
    const newTable = {
      number: newTableNumber,
      name: newTableName,
      guests: []
    };
    
    setTables([...tables, newTable]);
    setNewTableName('');
  };

  const onDragEnd = async (result) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;
    const guestId = draggableId.split('-')[1];
    
    try {
      // Remove from source if it was from a table
      if (source.droppableId.startsWith('table-')) {
        const sourceTableNumber = parseInt(source.droppableId.split('-')[1]);
        const existingArrangement = seatingArrangements.find(
          arr => arr.guest_id === guestId && arr.table_number === sourceTableNumber
        );
        if (existingArrangement) {
          await SeatingArrangement.delete(existingArrangement.id);
        }
      }

      // Add to destination if it's a table
      if (destination.droppableId.startsWith('table-')) {
        const destTableNumber = parseInt(destination.droppableId.split('-')[1]);
        const destTable = tables.find(t => t.number === destTableNumber);
        
        await SeatingArrangement.create({
          table_number: destTableNumber,
          table_name: destTable.name,
          guest_id: guestId,
          seat_position: destination.index + 1
        });
      }

      // Reload data to reflect changes
      loadData();
    } catch (error) {
      console.error('Error updating seating arrangement:', error);
    }
  };

  const getTotalGuestsAtTable = (tableGuests) => {
    return tableGuests.reduce((total, guest) => {
      return total + 1 + (guest.plus_one ? 1 : 0);
    }, 0);
  };

  return (
    <div className="space-y-6">
      {/* Add New Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Add New Table
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Input
              placeholder="Enter table name (e.g., 'Head Table', 'Family Table')"
              value={newTableName}
              onChange={(e) => setNewTableName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addNewTable()}
            />
            <Button onClick={addNewTable}>Add Table</Button>
          </div>
        </CardContent>
      </Card>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Unassigned Guests */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Unassigned Guests ({unassignedGuests.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Droppable droppableId="unassigned">
                  {(provided, snapshot) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className={`min-h-32 p-4 rounded-lg border-2 border-dashed transition-colors ${
                        snapshot.isDraggingOver ? 'border-rose-300 bg-rose-50' : 'border-gray-200'
                      }`}
                    >
                      {unassignedGuests.map((guest, index) => (
                        <Draggable 
                          key={guest.id} 
                          draggableId={`guest-${guest.id}`} 
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`p-3 mb-2 bg-white rounded-lg shadow-sm border cursor-move transition-transform ${
                                snapshot.isDragging ? 'shadow-lg scale-105' : 'hover:shadow-md'
                              }`}
                            >
                              <p className="font-medium text-sm">{guest.full_name}</p>
                              {guest.plus_one && (
                                <Badge variant="outline" className="text-xs mt-1">
                                  +1 {guest.plus_one_name || 'Guest'}
                                </Badge>
                              )}
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      {unassignedGuests.length === 0 && (
                        <p className="text-center text-gray-500 text-sm">
                          All guests assigned!
                        </p>
                      )}
                    </div>
                  )}
                </Droppable>
              </CardContent>
            </Card>
          </div>

          {/* Seating Tables */}
          <div className="lg:col-span-3">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {tables.map((table) => (
                <Card key={table.number} className="border-2 border-rose-100">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center justify-between">
                      <span>{table.name}</span>
                      <Badge variant="outline">
                        {getTotalGuestsAtTable(table.guests)} guests
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Droppable droppableId={`table-${table.number}`}>
                      {(provided, snapshot) => (
                        <div
                          {...provided.droppableProps}
                          ref={provided.innerRef}
                          className={`min-h-32 p-4 rounded-lg border-2 border-dashed transition-colors ${
                            snapshot.isDraggingOver ? 'border-rose-300 bg-rose-50' : 'border-gray-200'
                          }`}
                        >
                          {table.guests
                            .sort((a, b) => a.seatPosition - b.seatPosition)
                            .map((guest, index) => (
                            <Draggable 
                              key={guest.id} 
                              draggableId={`guest-${guest.id}`} 
                              index={index}
                            >
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={`p-3 mb-2 bg-white rounded-lg shadow-sm border cursor-move transition-transform ${
                                    snapshot.isDragging ? 'shadow-lg scale-105' : 'hover:shadow-md'
                                  }`}
                                >
                                  <p className="font-medium text-sm">{guest.full_name}</p>
                                  <div className="flex gap-1 mt-1">
                                    <Badge variant="secondary" className="text-xs">
                                      Seat {guest.seatPosition}
                                    </Badge>
                                    {guest.plus_one && (
                                      <Badge variant="outline" className="text-xs">
                                        +1 {guest.plus_one_name || 'Guest'}
                                      </Badge>
                                    )}
                                  </div>
                                  {guest.dietary_restrictions && (
                                    <Badge variant="outline" className="text-xs mt-1 bg-yellow-50 text-yellow-700">
                                      {guest.dietary_restrictions}
                                    </Badge>
                                  )}
                                </div>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                          {table.guests.length === 0 && (
                            <p className="text-center text-gray-400 text-sm">
                              Drag guests here
                            </p>
                          )}
                        </div>
                      )}
                    </Droppable>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </DragDropContext>
    </div>
  );
}