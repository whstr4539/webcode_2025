package cn.edu.sdu.java.server.controllers;

import cn.edu.sdu.java.server.payload.request.DataRequest;
import cn.edu.sdu.java.server.payload.response.DataResponse;
import cn.edu.sdu.java.server.payload.response.OptionItemList;
import cn.edu.sdu.java.server.services.ScholarshipService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/scholarship")
public class ScholarshipController {
    private final ScholarshipService scholarshipService;
    public ScholarshipController(ScholarshipService scholarshipService){
        this.scholarshipService = scholarshipService;
    }
    @PostMapping("/getStudentItemOptionList")
    public OptionItemList getStudentItemOptionList(@Valid @RequestBody DataRequest dataRequest) {
        return scholarshipService.getStudentItemOptionList(dataRequest);
    }
    @PostMapping("/getScholarshipList")
    public DataResponse getScholarshipList(@Valid @RequestBody DataRequest dataRequest) {
        return scholarshipService.getScholarshipList(dataRequest);
    }
    @PostMapping("/scholarshipSave")
    public DataResponse scholarshipSave(@Valid @RequestBody DataRequest dataRequest) {
        return scholarshipService.scholarshipSave(dataRequest);
    }
    @PostMapping("/scholarshipDelete")
    public DataResponse scholarshipDelete(@Valid @RequestBody DataRequest dataRequest) {
        return scholarshipService.scholarshipDelete(dataRequest);
    }
}
