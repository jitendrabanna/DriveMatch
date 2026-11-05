// Presentation policy v1: retain immutable scenario masters as published while
// removing their old trailing marker from current customer names. The enclosing
// workspace, scenario selector and documents still identify synthetic data.
export function customerName(sourceName: string): string {
    return sourceName.replace(/ Demo$/, '');
}
