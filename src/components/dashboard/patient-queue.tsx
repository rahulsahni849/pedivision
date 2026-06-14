"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface QueuePatient {
  id: string;
  name: string;
  age: string;
  status: "waiting" | "testing" | "complete";
  tests: string[];
}

const queue: QueuePatient[] = [
  { id: "1", name: "Emma Johnson", age: "3 yrs", status: "waiting", tests: ["Tumbling E", "Color"] },
  { id: "2", name: "Liam Brown", age: "2 yrs", status: "testing", tests: ["PLT"] },
  { id: "3", name: "Sophia Davis", age: "4 yrs", status: "waiting", tests: ["Full Suite"] },
  { id: "4", name: "Noah Wilson", age: "5 yrs", status: "complete", tests: ["Tumbling E", "Stereo"] },
];

export function PatientQueue() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">Patient Queue</h3>
          <Button variant="primary" size="sm">+ Add Patient</Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-gray-100">
          {queue.map((patient) => (
            <div
              key={patient.id}
              className="flex items-center justify-between px-6 py-3 hover:bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`h-2 w-2 rounded-full ${
                    patient.status === "waiting"
                      ? "bg-yellow-400"
                      : patient.status === "testing"
                      ? "bg-green-500"
                      : "bg-gray-300"
                  }`}
                />
                <div>
                  <p className="text-sm font-medium text-gray-900">{patient.name}</p>
                  <p className="text-xs text-gray-500">{patient.age} • {patient.tests.join(", ")}</p>
                </div>
              </div>
              <span className="text-xs capitalize text-gray-500">{patient.status}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
