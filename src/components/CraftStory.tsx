export function CraftStory() {
  return (
    <section
      id="craftsmanship"
      className="py-16 md:py-24 bg-[#EFEFED] border-y border-[#E4E4E0]"
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Material Provenance */}
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-[#5C5C57]">Materiality &amp; Provenance</p>
            <h2 className="mt-2 font-serif text-3xl md:text-4xl font-normal tracking-tight text-[#141413] text-balance">
              Honest surfaces shaped to age gracefully in natural light.
            </h2>

            <div className="mt-10 divide-y divide-[#DCDCD6] border-t border-b border-[#DCDCD6]">
              <div className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3">
                <h3 className="sm:col-span-5 text-base font-semibold text-[#141413]">
                  01. Quarry-Direct Travertine
                </h3>
                <p className="sm:col-span-7 text-sm leading-relaxed text-[#52524D]">
                  Each Vera pedestal and lamp plinth is milled from unresin-filled Italian travertine and honed matte by hand so natural mineral pores remain tactile.
                </p>
              </div>

              <div className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3">
                <h3 className="sm:col-span-5 text-base font-semibold text-[#141413]">
                  02. Unlacquered Architectural Brass
                </h3>
                <p className="sm:col-span-7 text-sm leading-relaxed text-[#52524D]">
                  Our lighting hardware and taper holders skip synthetic clear coats, allowing solid brushed brass to deepen into a warm honeyed patina through daily handling.
                </p>
              </div>

              <div className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3">
                <h3 className="sm:col-span-5 text-base font-semibold text-[#141413]">
                  03. Small-Batch Stoneware &amp; Flax
                </h3>
                <p className="sm:col-span-7 text-sm leading-relaxed text-[#52524D]">
                  Reduction-fired clay vessels and enzyme-washed Belgian flax textiles are produced in numbered batches of twenty to fifty pieces with zero synthetic blends.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Adjacent Attributable Client Proof */}
          <div className="lg:col-span-5 bg-[#F7F7F5] border border-[#DCDCD6] rounded-sm p-8 md:p-10">
            <p className="text-xs font-medium text-[#5C5C57]">Trade &amp; Residential Proof</p>
            <blockquote className="mt-5 font-serif text-2xl leading-snug text-[#141413]">
              “Before sourcing from nitaara, our studio spent weeks coordinating stone fabricators and lighting workshops separately. Outfitting our 14-residence Tribeca project with their alabaster lamps and travertine vessels cut procurement time by 3 weeks while giving every living room consistent material warmth.”
            </blockquote>
            <div className="mt-6 pt-5 border-t border-[#E4E4E0]">
              <p className="text-sm font-semibold text-[#141413]">Elena Vance</p>
              <p className="text-xs text-[#5C5C57]">
                Principal Architect · Vance &amp; Reid Residential Studio
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
