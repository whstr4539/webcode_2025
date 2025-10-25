package cn.edu.sdu.java.server.models;

import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.Date;
import java.util.List;

@Getter
@Setter
@Entity
@Table(name = "forum_post",uniqueConstraints = {
        })
public class ForumPost{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer postId;

    @Size(max = 200)
    private String title;

    @Size(max = 2000)
    private String content;

    @ManyToOne
    @JoinColumn(name = "authorId")
    private User author;

    private Integer viewCount = 0;
    
    private Integer likeCount = 0;
    
    private Integer commentCount = 0;
    
    private Date createTime;
    
    private Date updateTime;
    
    private Integer status = 1; // 1:正常 0:删除
    
    @Size(max = 50)
    private String category;
    
    private Boolean isTop = false; // 是否置顶
    
    private Boolean isHot = false; // 是否热门
    
    @Size(max = 200)
    private String tags;
}