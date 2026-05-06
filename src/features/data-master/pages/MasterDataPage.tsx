import React, { useState } from "react";
import { GuruList } from "../components/GuruList";
import { MapelList } from "../components/MapelList";
import { KelasList } from "../components/KelasList";
import { SlotList } from "../components/SlotList";
import { RelasiList } from "../components/RelasiList";
import { WaliList } from "../components/WaliList";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

type TabId = "guru" | "mapel" | "kelas" | "slot" | "relasi" | "wali";

export const MasterDataPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>("guru");

  const tabs: { id: TabId; label: string }[] = [
    { id: "guru", label: "Guru" },
    { id: "mapel", label: "Mata Pelajaran" },
    { id: "kelas", label: "Kelas" },
    { id: "slot", label: "Slot Waktu" },
    { id: "relasi", label: "Penugasan" },
    { id: "wali", label: "Wali Kelas" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold tracking-tight">Data Master</h2>
        <p className="text-muted-foreground">
          Entitas data inti yang digunakan sebagai dasar algoritma jadwal.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        <div className="bg-muted p-1 rounded-lg self-start flex gap-1">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? "secondary" : "ghost"}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-1.5 h-8 text-xs font-semibold rounded-md transition-all ${
                activeTab === tab.id 
                  ? "bg-background shadow-sm text-foreground" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        <Card className="border-none shadow-none bg-transparent">
          <CardContent className="p-0">
            {activeTab === "guru" && <GuruList />}
            {activeTab === "mapel" && <MapelList />}
            {activeTab === "kelas" && <KelasList />}
            {activeTab === "slot" && <SlotList />}
            {activeTab === "relasi" && <RelasiList />}
            {activeTab === "wali" && <WaliList />}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
