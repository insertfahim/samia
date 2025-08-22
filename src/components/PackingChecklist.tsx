"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Check, Plus, Trash2, Edit, Star } from "lucide-react";
import { calculatePackingStats } from "@/lib/travel-utils";

interface PackingItem {
    id: string;
    item: string;
    category: string;
    isPacked: boolean;
    isEssential: boolean;
    notes: string | null;
}

interface PackingChecklistProps {
    tripId: string;
    items: PackingItem[];
    onItemToggle: (itemId: string, isPacked: boolean) => void;
    onItemUpdate: (itemId: string, updates: Partial<PackingItem>) => void;
    onItemDelete: (itemId: string) => void;
    onItemAdd: (item: Omit<PackingItem, "id">) => void;
}

const categoryOptions = [
    "Clothing",
    "Electronics",
    "Documents",
    "Toiletries",
    "Accessories",
    "Entertainment",
    "Health & Safety",
    "Other",
];

const suggestedItems = {
    Clothing: [
        "T-shirts",
        "Pants/Jeans",
        "Underwear",
        "Socks",
        "Pajamas",
        "Swimwear",
        "Jacket/Coat",
        "Shoes",
        "Hat",
        "Scarf",
        "Gloves",
    ],
    Electronics: [
        "Phone",
        "Charger",
        "Power bank",
        "Camera",
        "Laptop",
        "Tablet",
        "Headphones",
        "Universal adapter",
        "USB cables",
    ],
    Documents: [
        "Passport",
        "ID",
        "Travel insurance",
        "Boarding passes",
        "Hotel confirmations",
        "Credit cards",
        "Cash",
        "Emergency contacts",
    ],
    Toiletries: [
        "Toothbrush",
        "Toothpaste",
        "Shampoo",
        "Soap",
        "Deodorant",
        "Razor",
        "Hair brush",
        "Makeup",
        "Sunscreen",
        "First aid kit",
    ],
    Accessories: [
        "Sunglasses",
        "Watch",
        "Jewelry",
        "Bag/Purse",
        "Wallet",
        "Keys",
        "Umbrella",
        "Water bottle",
        "Travel pillow",
    ],
    Entertainment: [
        "Books",
        "Magazines",
        "Games",
        "Music player",
        "Playing cards",
        "Journal",
        "Pens",
    ],
    "Health & Safety": [
        "Medications",
        "Prescriptions",
        "Face masks",
        "Hand sanitizer",
        "Emergency kit",
        "Flashlight",
        "Whistle",
    ],
};

export default function PackingChecklist({
    tripId,
    items,
    onItemToggle,
    onItemUpdate,
    onItemDelete,
    onItemAdd,
}: PackingChecklistProps) {
    const [newItem, setNewItem] = useState({
        item: "",
        category: "Other",
        isEssential: false,
        notes: "",
    });
    const [editingItem, setEditingItem] = useState<string | null>(null);
    const [showAddForm, setShowAddForm] = useState(false);
    const [showSuggestions, setShowSuggestions] = useState(false);

    const stats = calculatePackingStats(items);

    const handleAddItem = () => {
        if (!newItem.item.trim()) return;

        onItemAdd({
            item: newItem.item.trim(),
            category: newItem.category,
            isPacked: false,
            isEssential: newItem.isEssential,
            notes: newItem.notes.trim() || null,
        });

        setNewItem({
            item: "",
            category: "Other",
            isEssential: false,
            notes: "",
        });
        setShowAddForm(false);
    };

    const handleEditItem = (itemId: string) => {
        const item = items.find((i) => i.id === itemId);
        if (!item) return;

        onItemUpdate(itemId, {
            item: newItem.item.trim(),
            category: newItem.category,
            isEssential: newItem.isEssential,
            notes: newItem.notes.trim() || null,
        });

        setEditingItem(null);
        setNewItem({
            item: "",
            category: "Other",
            isEssential: false,
            notes: "",
        });
    };

    const startEditing = (item: PackingItem) => {
        setEditingItem(item.id);
        setNewItem({
            item: item.item,
            category: item.category,
            isEssential: item.isEssential,
            notes: item.notes || "",
        });
    };

    const addSuggestedItem = (itemName: string, category: string) => {
        onItemAdd({
            item: itemName,
            category,
            isPacked: false,
            isEssential: false,
            notes: null,
        });
    };

    const groupedItems = items.reduce((acc, item) => {
        if (!acc[item.category]) {
            acc[item.category] = [];
        }
        acc[item.category].push(item);
        return acc;
    }, {} as Record<string, PackingItem[]>);

    return (
        <div className="bg-white rounded-lg shadow-sm border p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-medium text-gray-900">
                        Packing Checklist
                    </h3>
                    <p className="text-sm text-gray-500">
                        {stats.packed} of {stats.total} items packed
                        {stats.essential > 0 &&
                            ` • ${stats.essentialPacked}/${stats.essential} essential items packed`}
                    </p>
                </div>
                <div className="flex space-x-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowSuggestions(!showSuggestions)}
                    >
                        Suggestions
                    </Button>
                    <Button
                        size="sm"
                        onClick={() => setShowAddForm(!showAddForm)}
                        className="flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" />
                        Add Item
                    </Button>
                </div>
            </div>

            {/* Progress Bar */}
            {stats.total > 0 && (
                <div className="mb-6">
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                        <span>Progress</span>
                        <span>
                            {Math.round((stats.packed / stats.total) * 100)}%
                        </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                            style={{
                                width: `${(stats.packed / stats.total) * 100}%`,
                            }}
                        ></div>
                    </div>
                </div>
            )}

            {/* Add Item Form */}
            {showAddForm && (
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <h4 className="font-medium text-gray-900 mb-3">
                        Add New Item
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                            type="text"
                            placeholder="Item name"
                            value={newItem.item}
                            onChange={(e) =>
                                setNewItem((prev) => ({
                                    ...prev,
                                    item: e.target.value,
                                }))
                            }
                            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <select
                            value={newItem.category}
                            onChange={(e) =>
                                setNewItem((prev) => ({
                                    ...prev,
                                    category: e.target.value,
                                }))
                            }
                            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            {categoryOptions.map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-center gap-4 mt-3">
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={newItem.isEssential}
                                onChange={(e) =>
                                    setNewItem((prev) => ({
                                        ...prev,
                                        isEssential: e.target.checked,
                                    }))
                                }
                                className="rounded"
                            />
                            <span className="text-sm text-gray-700">
                                Essential item
                            </span>
                        </label>
                    </div>
                    <textarea
                        placeholder="Notes (optional)"
                        value={newItem.notes}
                        onChange={(e) =>
                            setNewItem((prev) => ({
                                ...prev,
                                notes: e.target.value,
                            }))
                        }
                        className="w-full mt-3 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows={2}
                    />
                    <div className="flex justify-end space-x-2 mt-3">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowAddForm(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            size="sm"
                            onClick={handleAddItem}
                            disabled={!newItem.item.trim()}
                        >
                            Add Item
                        </Button>
                    </div>
                </div>
            )}

            {/* Suggestions */}
            {showSuggestions && (
                <div className="bg-blue-50 rounded-lg p-4 mb-6">
                    <h4 className="font-medium text-gray-900 mb-3">
                        Suggested Items
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(suggestedItems).map(
                            ([category, suggestions]) => (
                                <div key={category}>
                                    <h5 className="font-medium text-sm text-gray-700 mb-2">
                                        {category}
                                    </h5>
                                    <div className="space-y-1">
                                        {suggestions.map((item, index) => (
                                            <button
                                                key={index}
                                                onClick={() =>
                                                    addSuggestedItem(
                                                        item,
                                                        category
                                                    )
                                                }
                                                className="block w-full text-left px-2 py-1 text-sm text-blue-700 hover:bg-blue-100 rounded"
                                            >
                                                + {item}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                </div>
            )}

            {/* Items List */}
            {items.length === 0 ? (
                <div className="text-center py-8">
                    <p className="text-gray-500">
                        No items in your packing list yet.
                    </p>
                    <p className="text-sm text-gray-400 mt-1">
                        Start by adding some items!
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {Object.entries(groupedItems).map(
                        ([category, categoryItems]) => (
                            <div key={category}>
                                <h4 className="font-medium text-gray-900 mb-2">
                                    {category}
                                </h4>
                                <div className="space-y-2">
                                    {categoryItems.map((item) => (
                                        <div
                                            key={item.id}
                                            className={`flex items-center gap-3 p-3 rounded-lg border ${
                                                item.isPacked
                                                    ? "bg-green-50 border-green-200"
                                                    : "bg-white border-gray-200"
                                            }`}
                                        >
                                            <button
                                                onClick={() =>
                                                    onItemToggle(
                                                        item.id,
                                                        !item.isPacked
                                                    )
                                                }
                                                className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center ${
                                                    item.isPacked
                                                        ? "bg-green-500 border-green-500 text-white"
                                                        : "border-gray-300 hover:border-green-500"
                                                }`}
                                            >
                                                {item.isPacked && (
                                                    <Check className="w-3 h-3" />
                                                )}
                                            </button>

                                            <div className="flex-1 min-w-0">
                                                {editingItem === item.id ? (
                                                    <div className="space-y-2">
                                                        <input
                                                            type="text"
                                                            value={newItem.item}
                                                            onChange={(e) =>
                                                                setNewItem(
                                                                    (prev) => ({
                                                                        ...prev,
                                                                        item: e
                                                                            .target
                                                                            .value,
                                                                    })
                                                                )
                                                            }
                                                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                                        />
                                                        <div className="flex gap-2">
                                                            <select
                                                                value={
                                                                    newItem.category
                                                                }
                                                                onChange={(e) =>
                                                                    setNewItem(
                                                                        (
                                                                            prev
                                                                        ) => ({
                                                                            ...prev,
                                                                            category:
                                                                                e
                                                                                    .target
                                                                                    .value,
                                                                        })
                                                                    )
                                                                }
                                                                className="px-2 py-1 border border-gray-300 rounded text-sm"
                                                            >
                                                                {categoryOptions.map(
                                                                    (cat) => (
                                                                        <option
                                                                            key={
                                                                                cat
                                                                            }
                                                                            value={
                                                                                cat
                                                                            }
                                                                        >
                                                                            {
                                                                                cat
                                                                            }
                                                                        </option>
                                                                    )
                                                                )}
                                                            </select>
                                                            <label className="flex items-center gap-1 text-sm">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={
                                                                        newItem.isEssential
                                                                    }
                                                                    onChange={(
                                                                        e
                                                                    ) =>
                                                                        setNewItem(
                                                                            (
                                                                                prev
                                                                            ) => ({
                                                                                ...prev,
                                                                                isEssential:
                                                                                    e
                                                                                        .target
                                                                                        .checked,
                                                                            })
                                                                        )
                                                                    }
                                                                    className="rounded"
                                                                />
                                                                <span>
                                                                    Essential
                                                                </span>
                                                            </label>
                                                        </div>
                                                        <textarea
                                                            value={
                                                                newItem.notes
                                                            }
                                                            onChange={(e) =>
                                                                setNewItem(
                                                                    (prev) => ({
                                                                        ...prev,
                                                                        notes: e
                                                                            .target
                                                                            .value,
                                                                    })
                                                                )
                                                            }
                                                            placeholder="Notes"
                                                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                                            rows={2}
                                                        />
                                                        <div className="flex gap-2">
                                                            <Button
                                                                size="sm"
                                                                onClick={() =>
                                                                    handleEditItem(
                                                                        item.id
                                                                    )
                                                                }
                                                                disabled={
                                                                    !newItem.item.trim()
                                                                }
                                                            >
                                                                Save
                                                            </Button>
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() =>
                                                                    setEditingItem(
                                                                        null
                                                                    )
                                                                }
                                                            >
                                                                Cancel
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <span
                                                                className={`font-medium ${
                                                                    item.isPacked
                                                                        ? "line-through text-gray-500"
                                                                        : "text-gray-900"
                                                                }`}
                                                            >
                                                                {item.item}
                                                            </span>
                                                            {item.isEssential && (
                                                                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                                            )}
                                                        </div>
                                                        {item.notes && (
                                                            <p className="text-sm text-gray-500 mt-1">
                                                                {item.notes}
                                                            </p>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            {editingItem !== item.id && (
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={() =>
                                                            startEditing(item)
                                                        }
                                                        className="p-1 text-gray-400 hover:text-gray-600"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            onItemDelete(
                                                                item.id
                                                            )
                                                        }
                                                        className="p-1 text-gray-400 hover:text-red-600"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )
                    )}
                </div>
            )}
        </div>
    );
}
