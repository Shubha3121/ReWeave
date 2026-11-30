import React from 'react';
import {
  Code,
  Layers,
  Database,
  Shield,
  Workflow,
  Sparkles,
  BookOpen,
  CheckCircle2,
  GitBranch,
  Cpu
} from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-100 text-forest-800 text-xs font-bold border border-forest-200 mb-3">
          Academic Project • Object-Oriented Analysis and Development (OOAD)
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-charcoal tracking-tight">
          System Architecture &amp; OOAD Specifications
        </h1>
        <p className="mt-3 text-sm md:text-base text-sage-800 leading-relaxed">
          Comprehensive documentation of class definitions, domain attributes, methods, CRC cards, and Gang of Four (GoF) design patterns implemented across the ReWeave platform.
        </p>
      </div>

      {/* Core OOP Concepts Demonstrated */}
      <section className="bg-white rounded-2xl p-6 md:p-8 border border-sage-200 shadow-sm space-y-6">
        <h2 className="text-xl font-extrabold text-charcoal flex items-center gap-2">
          <Cpu className="w-5 h-5 text-forest-800" /> Object-Oriented Principles in Implementation
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 rounded-xl bg-warmbg border border-sage-200">
            <h3 className="font-bold text-sm text-forest-900">1. Encapsulation &amp; Information Hiding</h3>
            <p className="mt-1 text-xs text-sage-800 leading-relaxed">
              Attributes like <code>_password_hash</code>, <code>_available_quantity_kg</code>, and <code>_status</code> are protected with private prefixes. Access is controlled via getters, setters, and explicit business transaction methods, completely hiding password hashes from API responses.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-warmbg border border-sage-200">
            <h3 className="font-bold text-sm text-forest-900">2. Inheritance &amp; Subtyping</h3>
            <p className="mt-1 text-xs text-sage-800 leading-relaxed">
              The base class <code>User</code> is extended by <code>Donor</code> and <code>Collector</code>. All child classes inherit identity, authentication, and security properties while defining specialized role behaviors and capabilities.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-warmbg border border-sage-200">
            <h3 className="font-bold text-sm text-forest-900">3. Polymorphism</h3>
            <p className="mt-1 text-xs text-sage-800 leading-relaxed">
              Each user subclass implements its own polymorphic <code>get_dashboard(db_context)</code> method. When the client requests <code>/api/auth/dashboard</code>, the server dynamically dispatches to the correct subclass implementation without explicit role branching.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-warmbg border border-sage-200">
            <h3 className="font-bold text-sm text-forest-900">4. Association &amp; Aggregation</h3>
            <p className="mt-1 text-xs text-sage-800 leading-relaxed">
              <code>OrganizationUser</code> maintains an association with the independent <code>Organization</code> domain entity via <code>organizationId</code>. <code>TextileBatch</code> aggregates multiple <code>RecoveryRecord</code> instances, preserving audit integrity even if an organization is deactivated.
            </p>
          </div>
        </div>
      </section>

      {/* Gang of Four (GoF) Design Patterns */}
      <section className="bg-white rounded-2xl p-6 md:p-8 border border-sage-200 shadow-sm space-y-6">
        <h2 className="text-xl font-extrabold text-charcoal flex items-center gap-2">
          <Workflow className="w-5 h-5 text-forest-800" /> GoF Design Patterns Implementation
        </h2>

        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-sage-200 bg-white">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-charcoal">Factory Pattern (Creational)</span>
              <span className="text-[11px] font-mono text-sage-600">backend/patterns/factory.py</span>
            </div>
            <p className="mt-2 text-xs text-sage-800 leading-relaxed">
              <code>UserFactory.create_user(role, **kwargs)</code>: Centralizes role-specific instantiation. Guarantees that public self-registration cannot instantiate administrative or staff privilege objects.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-sage-200 bg-white">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-charcoal">Strategy Pattern (Behavioral)</span>
              <span className="text-[11px] font-mono text-sage-600">backend/patterns/strategy.py</span>
            </div>
            <p className="mt-2 text-xs text-sage-800 leading-relaxed">
              <code>ClassificationStrategy</code>: Enables interchangeable classification algorithms. <code>ConditionBasedClassificationStrategy</code> evaluates physical wear, while <code>MaterialSpecificClassificationStrategy</code> adjusts recommendations for dense fibers like Denim and protein polymers like Silk.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-sage-200 bg-white">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-charcoal">Observer Pattern (Behavioral)</span>
              <span className="text-[11px] font-mono text-sage-600">backend/patterns/observer.py</span>
            </div>
            <p className="mt-2 text-xs text-sage-800 leading-relaxed">
              <code>NotificationSubject</code>, <code>InAppNotificationObserver</code>, <code>StatusHistoryObserver</code>: Decouples status transitions from notifications and audit trails. When batches or requests change status, registered observers create in-app notifications and write to <code>status_history</code>.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-sage-200 bg-white">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-charcoal">Repository Pattern (Architectural)</span>
              <span className="text-[11px] font-mono text-sage-600">backend/patterns/repository.py</span>
            </div>
            <p className="mt-2 text-xs text-sage-800 leading-relaxed">
              <code>BaseRepository</code>: Isolates persistence logic from domain entities and REST blueprints. Enforces atomic quantity updates (<code>atomic_allocate_quantity</code>, <code>atomic_record_recovery</code>) to avoid race conditions and negative inventory.
            </p>
          </div>
        </div>
      </section>

      {/* Class Definitions & CRC Summary Table */}
      <section className="bg-white rounded-2xl p-6 md:p-8 border border-sage-200 shadow-sm space-y-6">
        <h2 className="text-xl font-extrabold text-charcoal flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-forest-800" /> Domain Class Responsibility Collaborator (CRC) Cards
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-sage-200 bg-warmbg text-sage-800 font-bold uppercase tracking-wider text-[11px]">
                <th className="p-3">Class</th>
                <th className="p-3">Core Responsibilities</th>
                <th className="p-3">Collaborators</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-100 text-charcoal">
              <tr>
                <td className="p-3 font-bold text-forest-900">User / Subclasses</td>
                <td className="p-3">Authenticate, manage credentials, polymorphism via <code>get_dashboard()</code>.</td>
                <td className="p-3 font-mono text-[11px]">TextileBatch, MaterialRequest, DatabaseManager</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-forest-900">TextileBatch</td>
                <td className="p-3">Manage full lifecycle, maintain separate registered/collected/available/allocated quantities.</td>
                <td className="p-3 font-mono text-[11px]">User, Organization, MaterialRequest, RecoveryRecord</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-forest-900">Organization</td>
                <td className="p-3">Manage recovery enterprise details, request materials, record recovery activities.</td>
                <td className="p-3 font-mono text-[11px]">OrganizationUser, TextileBatch, RecoveryRecord</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-forest-900">MaterialRequest</td>
                <td className="p-3">Represent reservation of material, enforce non-negative allocation limits.</td>
                <td className="p-3 font-mono text-[11px]">Organization, TextileBatch, Administrator</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-forest-900">RecoveryRecord</td>
                <td className="p-3">Capture verified diversion from landfill, prevent exceeding allocated quantities.</td>
                <td className="p-3 font-mono text-[11px]">Organization, TextileBatch, Administrator</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
