package com.example.registration;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Angular owns these URLs. A refresh of /login or /account must still return the
 * single-page app instead of a Spring 404.
 */
@Controller
public class PageController {

    @GetMapping({ "/", "/register", "/login", "/account" })
    public String app() {
        return "forward:/index.html";
    }
}
