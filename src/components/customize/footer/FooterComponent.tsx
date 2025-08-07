"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pencil, Trash2, Plus, Save, MoveVertical, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type FooterItem = {
  id: string;
  titleEn: string;
  titleCn: string;
  url: string;
  order: number;
};

type FooterColumn = {
  id: string;
  titleEn: string;
  titleCn: string;
  items: FooterItem[];
};

const FooterComponent = () => {
  const { toast } = useToast();
  const [columns, setColumns] = useState<FooterColumn[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingColumnId, setEditingColumnId] = useState<string | null>(null);
  const [editingColumnTitle, setEditingColumnTitle] = useState<{
    en: string;
    cn: string;
  }>({ en: "", cn: "" });
  const [editingItem, setEditingItem] = useState<{
    columnId: string | null;
    itemId: string | null;
    titleEn: string;
    titleCn: string;
    url: string;
  }>({
    columnId: null,
    itemId: null,
    titleEn: "",
    titleCn: "",
    url: "",
  });
  const [activeColumn, setActiveColumn] = useState<string | null>(null);

  // Fetch footer settings
  useEffect(() => {
    const fetchFooterSettings = async () => {
      try {
        const response = await fetch("/api/settings/footer");
        if (response.ok) {
          const data = await response.json();
          console.log(data);
          // If footerColumns is empty, initialize with default columns
          setColumns(data.footerColumns);
        } else {
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to fetch footer settings",
          });
        }
      } catch (error) {
        console.error("Error fetching footer settings:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load footer settings",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchFooterSettings();
  }, [toast]);

  // Save footer settings
  const saveFooterSettings = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/settings/footer", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ footerColumns: columns }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Footer settings saved successfully",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to save footer settings",
        });
      }
    } catch (error) {
      console.error("Error saving footer settings:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save settings",
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle column title editing
  const startEditingColumn = (columnId: string, titleEn: string, titleCn: string) => {
    console.log("Editing column:", columnId, titleEn); // Add this for debugging
    setEditingColumnId(columnId);
    setEditingColumnTitle({ en: titleEn, cn: titleCn });
  };

  const saveColumnTitle = () => {
    if (!editingColumnId) return;

    setColumns((prevColumns) =>
      prevColumns.map((col) =>
        col.id === editingColumnId ? { 
          ...col, 
          titleEn: editingColumnTitle.en,
          titleCn: editingColumnTitle.cn 
        } : col
      )
    );

    setEditingColumnId(null);
    setEditingColumnTitle({ en: "", cn: "" });
  };

  // Handle item editing
  const startEditingItem = (
    columnId: string,
    itemId: string | null,
    titleEn: string = "",
    titleCn: string = "",
    url: string = ""
  ) => {
    setEditingItem({
      columnId,
      itemId,
      titleEn,
      titleCn,
      url,
    });
    setActiveColumn(columnId);
  };

  const saveItem = () => {
    if (!editingItem.columnId) return;

    const { columnId, itemId, titleEn, titleCn, url } = editingItem;

    setColumns((prevColumns) => {
      return prevColumns.map((col) => {
        if (col.id !== columnId) return col;

        // If adding new item
        if (!itemId) {
          const newItem: FooterItem = {
            id: `item_${Date.now()}`,
            titleEn,
            titleCn,
            url,
            order: col.items.length,
          };
          return {
            ...col,
            items: [...col.items, newItem],
          };
        }

        // If editing existing item
        return {
          ...col,
          items: col.items.map((item) =>
            item.id === itemId ? { ...item, titleEn, titleCn, url } : item
          ),
        };
      });
    });

    // Reset editing state
    setEditingItem({
      columnId: null,
      itemId: null,
      titleEn: "",
      titleCn: "",
      url: "",
    });
    setActiveColumn(null);
  };

  const deleteItem = (columnId: string, itemId: string) => {
    setColumns((prevColumns) =>
      prevColumns.map((col) =>
        col.id === columnId
          ? { ...col, items: col.items.filter((item) => item.id !== itemId) }
          : col
      )
    );
  };

  const moveItemUp = (columnId: string, itemId: string) => {
    setColumns((prevColumns) => {
      return prevColumns.map((col) => {
        if (col.id !== columnId) return col;

        const itemIndex = col.items.findIndex((item) => item.id === itemId);
        if (itemIndex <= 0) return col; // Already at the top

        const newItems = [...col.items];
        // Swap with previous item
        [newItems[itemIndex - 1], newItems[itemIndex]] = [
          newItems[itemIndex],
          newItems[itemIndex - 1],
        ];

        return {
          ...col,
          items: newItems,
        };
      });
    });
  };

  const moveItemDown = (columnId: string, itemId: string) => {
    setColumns((prevColumns) => {
      return prevColumns.map((col) => {
        if (col.id !== columnId) return col;

        const itemIndex = col.items.findIndex((item) => item.id === itemId);
        if (itemIndex < 0 || itemIndex >= col.items.length - 1) return col; // Already at the bottom

        const newItems = [...col.items];
        // Swap with next item
        [newItems[itemIndex], newItems[itemIndex + 1]] = [
          newItems[itemIndex + 1],
          newItems[itemIndex],
        ];

        return {
          ...col,
          items: newItems,
        };
      });
    });
  };

  // Add this function to delete columns
  const deleteColumn = (columnId: string) => {
    console.log("Deleting column:", columnId); // Add this for debugging
    setColumns(columns.filter((col) => col.id !== columnId));

    // Reset editing states if the column being edited is deleted
    if (editingColumnId === columnId) {
      setEditingColumnId(null);
      setEditingColumnTitle({ en: "", cn: "" });
    }

    if (activeColumn === columnId) {
      setActiveColumn(null);
      setEditingItem({
        columnId: null,
        itemId: null,
        titleEn: "",
        titleCn: "",
        url: "",
      });
    }
  };

  // Add this function to add new columns
  const addNewColumn = () => {
    const newColumn: FooterColumn = {
      id: `col_${Date.now()}`,
      titleEn: `New Column`,
      titleCn: `新栏目`,
      items: [],
    };

    setColumns([...columns, newColumn]);
    // Optionally start editing the new column title immediately
    setEditingColumnId(newColumn.id);
    setEditingColumnTitle({ en: newColumn.titleEn, cn: newColumn.titleCn });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[100vh]">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold mb-6">
        Footer Editor
      </h1>

      <div className="bg-white p-8 rounded-lg shadow-sm">
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {columns.map((column) => (
              <div
                key={column.id || column.titleEn}
                className="border rounded-md p-4 space-y-4"
              >
                <div className="flex items-center justify-between">
                  {editingColumnId === column.id ? (
                    <div className="flex flex-col gap-2 w-full">
                      <div className="flex items-center gap-2 w-full">
                        <Input
                          value={editingColumnTitle.en}
                          onChange={(e) => setEditingColumnTitle({...editingColumnTitle, en: e.target.value})}
                          className="flex-grow"
                          placeholder="English title"
                        />
                      </div>
                      <div className="flex items-center gap-2 w-full">
                        <Input
                          value={editingColumnTitle.cn}
                          onChange={(e) => setEditingColumnTitle({...editingColumnTitle, cn: e.target.value})}
                          className="flex-grow"
                          placeholder="Chinese title"
                        />
                        <Button size="icon" onClick={saveColumnTitle}>
                          <Check className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div>
                        <h2 className="text-lg font-medium">{column.titleEn}</h2>
                        <h3 className="text-sm text-gray-500">{column.titleCn}</h3>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            startEditingColumn(column.id, column.titleEn, column.titleCn);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="text-sm font-medium">Footer Links</h3>
                  <div className="space-y-2">
                    {column.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between border p-2 rounded-md"
                      >
                        <div>
                          <div className="font-medium">{item.titleEn}</div>
                          <div className="text-sm">{item.titleCn}</div>
                          <div className="text-sm text-gray-500 truncate">{item.url}</div>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              startEditingItem(
                                column.id,
                                item.id,
                                item.titleEn,
                                item.titleCn,
                                item.url
                              );
                            }}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteItem(column.id, item.id);
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                          <div className="flex flex-col gap-1 mt-[2px]">
                            <Button
                              variant="secondary"
                              size="icon"
                              className="h-4"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveItemUp(column.id, item.id);
                              }}
                              disabled={column.items.indexOf(item) === 0}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="15"
                                height="15"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <polyline points="18 15 12 9 6 15"></polyline>
                              </svg>
                            </Button>
                            <Button
                              variant="secondary"
                              size="icon"
                              className="h-4"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveItemDown(column.id, item.id);
                              }}
                              disabled={
                                column.items.indexOf(item) ===
                                column.items.length - 1
                              }
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="15"
                                height="15"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <polyline points="6 9 12 15 18 9"></polyline>
                              </svg>
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {activeColumn === column.id ? (
                  <div className="space-y-2 border-t pt-2 mt-2">
                    <h3 className="text-sm font-medium">
                      {editingItem.itemId ? "Edit Link" : "Add New Link"}
                    </h3>
                    <Input
                      placeholder="English Title"
                      value={editingItem.titleEn}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          titleEn: e.target.value,
                        })
                      }
                      className="mb-2"
                    />
                    <Input
                      placeholder="Chinese Title"
                      value={editingItem.titleCn}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          titleCn: e.target.value,
                        })
                      }
                      className="mb-2"
                    />
                    <Input
                      placeholder="URL"
                      value={editingItem.url}
                      onChange={(e) =>
                        setEditingItem({ ...editingItem, url: e.target.value })
                      }
                      className="mb-2"
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setEditingItem({
                            columnId: null,
                            itemId: null,
                            titleEn: "",
                            titleCn: "",
                            url: "",
                          });
                          setActiveColumn(null);
                        }}
                      >
                        Cancel
                      </Button>
                      <Button onClick={saveItem}>
                        {editingItem.itemId ? "Update" : "Add"}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => startEditingItem(column.id, null)}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Link
                  </Button>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <Button
              onClick={saveFooterSettings}
              disabled={loading}
              className="bg-primary hover:bg-primary/90"
            >
              {loading ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FooterComponent;
