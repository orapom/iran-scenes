// The drawn sheets of the prayer hall, ported stroke by stroke from src/scenes/nasir-al-mulk/tex/ (the JavaScript file named in each holds the sources and the reasons).
pub mod kit; pub mod glass; pub mod rugs; pub mod stone; pub mod vaults; pub mod net; pub mod dome; pub mod band; pub mod walls;
use crate::paint::Pen; use crate::scene::Sheet;
pub fn draw(s: Sheet) -> Pen {
    match s {
        Sheet::Light => glass::windows(false), Sheet::Look => glass::windows(true), Sheet::Halo => glass::halo(), Sheet::Brick => stone::brick(), Sheet::Stone => stone::stone(), Sheet::Floor => stone::floor(), Sheet::Wood => stone::wood(),
        Sheet::Qibla => walls::qibla(), Sheet::PanelNorth => walls::panel(2.6, 2.9, "lav", 4, 230.0), Sheet::PanelMihrab => walls::panel(0.42, 1.0, "gold", 1, 420.0), Sheet::PanelWest => walls::panel(0.88, 2.2, "cobalt", 2, 300.0), Sheet::Ground => walls::ground(),
        Sheet::DomeFloral => dome::floral(), Sheet::DomeBrick => vaults::dome_brick(), Sheet::Band => band::band(), Sheet::ArchFloral => vaults::arch_floral(), Sheet::Dots => vaults::dots(), Sheet::Net => net::net(), Sheet::Runner => rugs::runner(),
        Sheet::Rug0 | Sheet::Rug1 | Sheet::Rug2 | Sheet::Rug3 | Sheet::Rug4 | Sheet::Rug5 | Sheet::Rug6 => rugs::rug(s as usize - Sheet::Rug0 as usize), Sheet::None => unreachable!(),
    }
}
// wrapped round at the edges, or not
pub fn tiled(s: Sheet) -> bool { matches!(s, Sheet::Brick | Sheet::PanelNorth | Sheet::PanelMihrab | Sheet::PanelWest | Sheet::Ground | Sheet::Stone | Sheet::Floor | Sheet::Dots | Sheet::Wood) }
