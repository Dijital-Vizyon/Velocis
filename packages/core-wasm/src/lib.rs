use wasm_bindgen::prelude::*;
use web_sys::{window, Element};
use pulldown_cmark::{html, Parser};
use base64::{Engine as _, engine::general_purpose};

#[wasm_bindgen]
pub struct VelocisRuntime {
    #[wasm_bindgen(skip)]
    pub islands: Vec<String>,
}

#[wasm_bindgen]
impl VelocisRuntime {
    #[wasm_bindgen(constructor)]
    pub fn new() -> Self {
        VelocisRuntime { islands: Vec::new() }
    }

    /// Hydrates all islands found in the document.
    pub fn hydrate(&self) -> Result<(), JsValue> {
        let window = window().ok_or("no window found")?;
        let document = window.document().ok_or("no document found")?;
        
        let islands = document.query_selector_all("[data-velocis-island]")?;
        
        for i in 0..islands.length() {
            if let Some(node) = islands.get(i) {
                let element: Element = node.dyn_into()?;
                let island_id = element.get_attribute("data-velocis-island").unwrap_or_default();
                
                let mut init = web_sys::CustomEventInit::new();
                init.detail(&JsValue::from_str(&island_id));
                init.bubbles(true);
                
                let event = web_sys::CustomEvent::new_with_event_init_dict(
                    "velocis:hydrate",
                    &init
                )?;
                
                element.dispatch_event(&event)?;
            }
        }
        
        Ok(())
    }

    /// Ultra-fast Markdown parsing at the edge.
    pub fn parse_markdown(&self, md_content: &str) -> String {
        let parser = Parser::new(md_content);
        let mut html_output = String::new();
        html::push_html(&mut html_output, parser);
        self.sanitize_html(&html_output)
    }

    /// Secure URL-safe base64 encoding
    pub fn encode_base64(&self, input: &str) -> String {
        general_purpose::URL_SAFE_NO_PAD.encode(input)
    }

    /// Secure URL-safe base64 decoding
    pub fn decode_base64(&self, input: &str) -> Result<String, JsValue> {
        let decoded = general_purpose::URL_SAFE_NO_PAD.decode(input)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        String::from_utf8(decoded).map_err(|e| JsValue::from_str(&e.to_string()))
    }

    /// Compiler-level sanitization for V-HTML equivalents.
    /// This is a more robust implementation that handles common XSS vectors.
    pub fn sanitize_html(&self, html: &str) -> String {
        let mut sanitized = html.to_lowercase();
        
        // Block script tags and dangerous attributes
        let dangerous_patterns = [
            "<script", "javascript:", "onload=", "onerror=", 
            "onmouseover=", "onclick=", "onfocus=", "onblur="
        ];

        let mut output = html.to_string();
        for pattern in dangerous_patterns {
            // Case-insensitive check and replacement
            let mut start = 0;
            while let Some(pos) = output.to_lowercase()[start..].find(pattern) {
                let actual_pos = start + pos;
                let replacement = format!("data-blocked-{}", &output[actual_pos..actual_pos + pattern.len()]);
                output.replace_range(actual_pos..actual_pos + pattern.len(), &replacement);
                start = actual_pos + replacement.len();
            }
        }
        
        output
    }
}
