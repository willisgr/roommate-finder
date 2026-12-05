package com.roommatefinder.controllers;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Serves the application's home page.
 */
@Controller
public class HomeController {

    /**
     * Displays the home page.
     *
     * @return the generated static home page file
     */
    @GetMapping("/")
    public String home() {
        return "index";
    }
}
