import { GarageApp } from "@/components/garage-app";
import { ProtectedRoute } from "@/components/protected-route";

export default function HomePage() {
  return (
    <ProtectedRoute>
      <GarageApp />
    </ProtectedRoute>
  );
}