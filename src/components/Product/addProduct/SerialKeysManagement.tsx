// import React, { useState } from "react";
// import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
// import { X, Upload, Plus } from "lucide-react";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";

// interface SerialKeysManagementProps {
//   serialKeys: string[];
//   setSerialKeys: React.Dispatch<React.SetStateAction<string[]>>;
//   sku: string;
//   setSku: React.Dispatch<React.SetStateAction<string>>;
// }

// const SerialKeysManagement: React.FC<SerialKeysManagementProps> = ({
//   serialKeys,
//   setSerialKeys,
//   sku,
//   setSku,
// }) => {
//   const [newKey, setNewKey] = useState("");
//   const [bulkKeys, setBulkKeys] = useState("");

//   const addKey = () => {
//     if (newKey.trim() !== "") {
//       setSerialKeys((prev) => [...prev, newKey.trim()]);
//       setNewKey("");
//     }
//   };

//   const removeKey = (index: number) => {
//     setSerialKeys((prev) => prev.filter((_, i) => i !== index));
//   };

//   const handleBulkImport = () => {
//     if (bulkKeys.trim() !== "") {
//       const keys = bulkKeys
//         .split("\n")
//         .map((key) => key.trim())
//         .filter((key) => key !== "");

//       setSerialKeys((prev) => [...prev, ...keys]);
//       setBulkKeys("");
//     }
//   };

//   return (
//     <div className="mt-10 bg-white rounded-lg p-8">
//       <h2 className="text-2xl font-semibold mb-6">Serial Keys Management</h2>

//       <div className="mb-6">
//         <Label htmlFor="sku">Product SKU</Label>
//         <Input
//           id="sku"
//           className="mt-1"
//           value={sku}
//           onChange={(e) => setSku(e.target.value)}
//           placeholder="Enter SKU"
//         />
//       </div>

//       <div className="flex items-end gap-2 mb-6">
//         <div className="flex-1">
//           <Label htmlFor="newKey">Add Serial Key</Label>
//           <Input
//             id="newKey"
//             value={newKey}
//             onChange={(e) => setNewKey(e.target.value)}
//             placeholder="Enter a serial key"
//             className="mt-1"
//             onKeyDown={(e) => {
//               if (e.key === "Enter") {
//                 e.preventDefault();
//                 addKey();
//               }
//             }}
//           />
//         </div>
//         <Button onClick={addKey} className="flex items-center gap-1">
//           <Plus size={16} /> Add Key
//         </Button>
//       </div>

//       <div className="mb-6">
//         <Label htmlFor="bulkKeys">Bulk Import Keys</Label>
//         <Textarea
//           id="bulkKeys"
//           value={bulkKeys}
//           onChange={(e) => setBulkKeys(e.target.value)}
//           placeholder="Enter one key per line"
//           className="mt-1 h-32"
//         />
//         <Button
//           onClick={handleBulkImport}
//           className="mt-2 flex items-center gap-1"
//           variant="outline"
//         >
//           <Upload size={16} /> Import Keys
//         </Button>
//       </div>

//       <div className="mt-6">
//         <h3 className="text-lg font-medium mb-2">
//           Serial Keys ({serialKeys.length})
//         </h3>

//         {serialKeys.length === 0 ? (
//           <p className="text-gray-500 italic">No serial keys added yet.</p>
//         ) : (
//           <div className="border rounded-md overflow-hidden">
//             <div className="max-h-96 overflow-y-auto">
//               {serialKeys.map((key, index) => (
//                 <div
//                   key={index}
//                   className="flex items-center justify-between p-3 border-b last:border-b-0 hover:bg-gray-50"
//                 >
//                   <span className="font-mono">{key}</span>
//                   <Button
//                     variant="ghost"
//                     size="sm"
//                     onClick={() => removeKey(index)}
//                     className="text-red-500 hover:text-red-700 hover:bg-red-50"
//                   >
//                     <X size={16} />
//                   </Button>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}
//       </div>

//       <p className="mt-4 text-sm text-gray-500">
//         Inventory count will automatically be set to the number of serial keys ({serialKeys.length}).
//       </p>
//     </div>
//   );
// };

// export default SerialKeysManagement;

import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X, Upload, Plus, Check } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

// Update the interface to use Date for assignedAt and remove orderReference
interface SerialKey {
  key: string;
  isAssigned: boolean;
  assignedAt: Date | null;
  assignedTo: string | null;
}

interface SerialKeysManagementProps {
  serialKeys: SerialKey[];
  setSerialKeys: React.Dispatch<React.SetStateAction<SerialKey[]>>;
  sku: string;
  setSku: React.Dispatch<React.SetStateAction<string>>;
}

const SerialKeysManagement: React.FC<SerialKeysManagementProps> = ({
  serialKeys,
  setSerialKeys,
  sku,
  setSku,
}) => {
  const [newKey, setNewKey] = useState("");
  const [bulkKeys, setBulkKeys] = useState("");

  const addKey = () => {
    if (newKey.trim() !== "") {
      setSerialKeys((prev) => [
        ...prev,
        {
          key: newKey.trim(),
          isAssigned: false,
          assignedAt: null,
          assignedTo: null,
        },
      ]);
      setNewKey("");
    }
  };

  const removeKey = (index: number) => {
    setSerialKeys((prev) => prev.filter((_, i) => i !== index));
  };

  const handleBulkImport = () => {
    if (bulkKeys.trim() !== "") {
      const keys = bulkKeys
        .split("\n")
        .map((key) => key.trim())
        .filter((key) => key !== "")
        .map((key) => ({
          key,
          isAssigned: false,
          assignedAt: null,
          assignedTo: null,
        }));

      setSerialKeys((prev) => [...prev, ...keys]);
      setBulkKeys("");
    }
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="mt-10 bg-white rounded-lg p-8">
      <h2 className="text-2xl font-semibold mb-6">Serial Keys Management</h2>

      <div className="mb-6">
        <Label htmlFor="sku">Product SKU</Label>
        <Input
          id="sku"
          className="mt-1"
          value={sku}
          onChange={(e) => setSku(e.target.value)}
          placeholder="Enter SKU"
        />
      </div>

      <div className="flex flex-col md:flex-row items-end gap-2 mb-6">
        <div className="flex-1 w-full">
          <Label htmlFor="newKey">Add Serial Key</Label>
          <Input
            id="newKey"
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            placeholder="Enter a serial key"
            className="mt-1"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addKey();
              }
            }}
          />
        </div>
        <Button onClick={addKey} className="flex items-center gap-1 mt-2 md:mt-0">
          <Plus size={16} /> Add Key
        </Button>
      </div>

      <div className="mb-6">
        <Label htmlFor="bulkKeys">Bulk Import Keys</Label>
        <Textarea
          id="bulkKeys"
          value={bulkKeys}
          onChange={(e) => setBulkKeys(e.target.value)}
          placeholder="Enter one key per line"
          className="mt-1 h-32"
        />
        <Button
          onClick={handleBulkImport}
          className="mt-2 flex items-center gap-1"
          variant="outline"
        >
          <Upload size={16} /> Import Keys
        </Button>
      </div>

      <div className="mt-6">
        <h3 className="text-lg font-medium mb-2">
          Serial Keys ({serialKeys.length})
        </h3>

        {serialKeys.length === 0 ? (
          <p className="text-gray-500 italic">No serial keys added yet.</p>
        ) : (
          <div className="border rounded-md overflow-hidden">
            {/* Wrap the table in a div with overflow-x-auto */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px]">
                <thead className="bg-gray-50 text-sm font-medium text-gray-500">
                  <tr>
                    <th className="py-3 px-4 text-left">Serial Key</th>
                    <th className="py-3 px-4 text-center w-[90px]">Status</th>
                    <th className="py-3 px-4 text-left w-[150px]">Assigned At</th>
                    <th className="py-3 px-4 text-left w-[120px]">Order ID</th>
                    <th className="py-3 px-4 text-right w-[80px]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {serialKeys.map((keyObj, index) => (
                    <tr key={index} className="border-t hover:bg-gray-50">
                      <td className="py-3 px-4 font-mono">{keyObj.key}</td>
                      <td className="py-3 px-4 text-center">
                        <Badge
                          variant={keyObj.isAssigned ? "default" : "outline"}
                        >
                          {keyObj.isAssigned ? (
                            <span className="flex items-center gap-1">
                              <Check className="h-3 w-3" /> Used
                            </span>
                          ) : (
                            "Available"
                          )}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {formatDate(keyObj.assignedAt)}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {keyObj.assignedTo || '-'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeKey(index)}
                          disabled={keyObj.isAssigned}
                          className={`${keyObj.isAssigned ? "text-gray-400" : "text-red-500 hover:text-red-700 hover:bg-red-50"}`}
                        >
                          <X size={16} />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex gap-2 text-sm text-gray-500">
        <p>
          Inventory count: {serialKeys.filter((k) => !k.isAssigned).length}{" "}
          available / {serialKeys.length} total
        </p>
      </div>
    </div>
  );
};

export default SerialKeysManagement;